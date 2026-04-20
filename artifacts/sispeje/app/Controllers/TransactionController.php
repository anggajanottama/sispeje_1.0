<?php

namespace App\Controllers;

use App\Models\TransactionModel;
use App\Models\FiscalYearModel;
use App\Models\SubKegiatanModel;
use App\Models\PredefinedItemModel;
use CodeIgniter\Controller;

class TransactionController extends Controller
{
    private const MAX_ARCHIVE_BYTES = 10485760; // 10 MB

    public function index()
    {
        $txModel  = new TransactionModel();
        $fyModel  = new FiscalYearModel();
        $skModel  = new SubKegiatanModel();
        $piModel  = new PredefinedItemModel();

        $activeFY  = $fyModel->getActive();
        $_sessF = session()->get('selected_fy_id'); $fyId = (int)($this->request->getGet('fy') ?: ($_sessF ?: ($activeFY['id'] ?? 0)));
        $skId      = (int)($this->request->getGet('sk') ?: 0);
        $piId      = (int)($this->request->getGet('pi') ?: 0);
        $page      = max(1, (int)($this->request->getGet('page') ?: 1));
        $limit     = 20;
        $offset    = ($page - 1) * $limit;

        $filters = [];
        if ($fyId)  $filters['fiscal_year_id']      = $fyId;
        if ($skId)  $filters['sub_kegiatan_id']     = $skId;
        if ($piId)  $filters['predefined_item_id']  = $piId;

        $result     = $txModel->getListWithRelations($filters, $limit, $offset);
        $totalPages = $result['total'] > 0 ? (int)ceil($result['total'] / $limit) : 1;

        return view('transactions/index', [
            'title'       => 'Transaksi',
            'years'       => $fyModel->orderBy('year', 'DESC')->findAll(),
            'subKegiatanList' => $fyId ? $skModel->getByFiscalYear($fyId) : [],
            'predefinedItems' => $piModel->getAllOrdered(),
            'transactions'=> $result['data'],
            'total'       => $result['total'],
            'page'        => $page,
            'totalPages'  => $totalPages,
            'fyId'        => $fyId,
            'skId'        => $skId,
            'piId'        => $piId,
            'activeFY'    => $activeFY,
        ]);
    }

    public function create()
    {
        $fyModel = new FiscalYearModel();
        $skModel = new SubKegiatanModel();
        $piModel = new PredefinedItemModel();
        $activeFY = $fyModel->getActive();
        $_sessF   = session()->get('selected_fy_id');
        $fyId     = $_sessF ?: ($activeFY['id'] ?? null);

        return view('transactions/create', [
            'title'          => 'Tambah Transaksi',
            'years'          => $fyModel->orderBy('year', 'DESC')->findAll(),
            'subKegiatanList'=> $fyId ? $skModel->getByFiscalYear($fyId) : [],
            'predefinedItems'=> $piModel->getAllOrdered(),
            'activeFY'       => $activeFY,
            'error'          => session()->getFlashdata('error'),
        ]);
    }

    // Upload dir inside public/ so Apache can serve files directly
    private function uploadDir(): string
    {
        $dir = FCPATH . 'uploads/arsip/';
        if (!is_dir($dir)) mkdir($dir, 0755, true);
        return $dir;
    }

    // Public URL for a disk file
    private function uploadUrl(string $diskName): string
    {
        return base_url('uploads/arsip/' . $diskName);
    }

    // Returns [diskPath, diskName] for a transaction, checking both public and writable locations
    private function diskFilePath(int $txId): ?string
    {
        // Check public/ folder first (new location)
        $pub = glob(FCPATH . 'uploads/arsip/' . $txId . '_*');
        if (!empty($pub)) return $pub[0];
        // Fallback: check old writable/ location
        $wri = glob(WRITEPATH . 'uploads/arsip/' . $txId . '_*');
        return !empty($wri) ? $wri[0] : null;
    }

    // Is file in public/ (can be served by Apache directly)?
    private function isPublicFile(string $path): bool
    {
        return strpos($path, FCPATH) === 0;
    }

    // Deletes any existing disk file for a transaction
    private function deleteDiskFile(int $txId): void
    {
        $path = $this->diskFilePath($txId);
        if ($path && file_exists($path)) unlink($path);
    }

    public function store()
    {
        $file = $this->request->getFile('archive');
        $archiveName = null;
        $archiveMime = null;
        $tempPath    = null;

        if ($file && $file->isValid() && !$file->hasMoved()) {
            if ($file->getSize() > self::MAX_ARCHIVE_BYTES) {
                return redirect()->to('transaksi/baru')->with('error', 'Ukuran arsip maksimal 10 MB.');
            }
            $archiveName = $file->getClientName();
            $archiveMime = $file->getMimeType();
            $tempPath    = $file->getTempName();
        }

        $txModel = new TransactionModel();
        $txId = $txModel->insert([
            'fiscal_year_id'     => (int) $this->request->getPost('fiscal_year_id'),
            'sub_kegiatan_id'    => (int) $this->request->getPost('sub_kegiatan_id'),
            'predefined_item_id' => (int) $this->request->getPost('predefined_item_id'),
            'transaction_date'   => $this->request->getPost('transaction_date'),
            'amount'             => (float) str_replace(['.', ','], ['', '.'], $this->request->getPost('amount')),
            'description'        => $this->request->getPost('description') ?: null,
            'archive_filename'   => $archiveName,
            'archive_data'       => null,
            'archive_mime'       => $archiveMime,
            'created_by'         => session()->get('user_id'),
        ], true);

        // Save file to disk (fast serving) after we have the ID
        if ($tempPath && $archiveName && $txId) {
            $ext      = pathinfo($archiveName, PATHINFO_EXTENSION);
            $diskName = $txId . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', $archiveName);
            copy($tempPath, $this->uploadDir() . $diskName);
        }

        return redirect()->to('transaksi')->with('success', 'Transaksi berhasil disimpan.');
    }

    public function edit(int $id)
    {
        $txModel = new TransactionModel();
        $tx = $txModel->getOneWithRelations($id);
        if (!$tx) return redirect()->to('transaksi')->with('error', 'Transaksi tidak ditemukan.');

        $fyModel = new FiscalYearModel();
        $skModel = new SubKegiatanModel();
        $piModel = new PredefinedItemModel();
        $fyId = $tx['fiscal_year_id'];

        return view('transactions/edit', [
            'title'          => 'Edit Transaksi',
            'tx'             => $tx,
            'years'          => $fyModel->orderBy('year', 'DESC')->findAll(),
            'subKegiatanList'=> $skModel->getByFiscalYear($fyId),
            'predefinedItems'=> $piModel->getAllOrdered(),
            'error'          => session()->getFlashdata('error'),
        ]);
    }

    public function update(int $id)
    {
        $txModel = new TransactionModel();
        $tx = $txModel->find($id);
        if (!$tx) return redirect()->to('transaksi')->with('error', 'Transaksi tidak ditemukan.');

        $file        = $this->request->getFile('archive');
        $archiveName = $tx['archive_filename'];
        $archiveMime = $tx['archive_mime'];
        $archiveData = $tx['archive_data']; // keep old blob unless replaced

        if ($file && $file->isValid() && !$file->hasMoved()) {
            if ($file->getSize() > self::MAX_ARCHIVE_BYTES) {
                return redirect()->to("transaksi/$id/edit")->with('error', 'Ukuran arsip maksimal 10 MB.');
            }
            // Delete old disk file and old blob, replace with new file on disk
            $this->deleteDiskFile($id);
            $archiveName = $file->getClientName();
            $archiveMime = $file->getMimeType();
            $archiveData = null; // no longer storing in DB
            $diskName    = $id . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', $archiveName);
            copy($file->getTempName(), $this->uploadDir() . $diskName);
        }

        $txModel->update($id, [
            'fiscal_year_id'     => (int) $this->request->getPost('fiscal_year_id'),
            'sub_kegiatan_id'    => (int) $this->request->getPost('sub_kegiatan_id'),
            'predefined_item_id' => (int) $this->request->getPost('predefined_item_id'),
            'transaction_date'   => $this->request->getPost('transaction_date'),
            'amount'             => (float) str_replace(['.', ','], ['', '.'], $this->request->getPost('amount')),
            'description'        => $this->request->getPost('description') ?: null,
            'archive_filename'   => $archiveName,
            'archive_data'       => $archiveData,
            'archive_mime'       => $archiveMime,
        ]);

        return redirect()->to('transaksi')->with('success', 'Transaksi berhasil diperbarui.');
    }

    public function delete(int $id)
    {
        $this->deleteDiskFile($id); // clean up disk file if exists
        $txModel = new TransactionModel();
        $txModel->delete($id);
        return redirect()->to('transaksi')->with('success', 'Transaksi berhasil dihapus.');
    }

    public function downloadArchive(int $id)
    {
        $db = \Config\Database::connect();
        $tx = $db->table('transactions')
                 ->select('archive_filename, archive_data, archive_mime')
                 ->where('id', $id)
                 ->get()->getRowArray();

        if (!$tx || !$tx['archive_filename']) {
            return redirect()->to('transaksi')->with('error', 'Arsip tidak ditemukan.');
        }

        $mime     = $tx['archive_mime'] ?: 'application/octet-stream';
        $filename = $tx['archive_filename'];

        while (ob_get_level()) ob_end_clean();
        if (function_exists('apache_setenv')) {
            apache_setenv('no-gzip', '1');
            apache_setenv('dont-vary', '1');
        }
        header('Content-Encoding: identity');
        header('Content-Type: ' . $mime);
        header('Content-Disposition: attachment; filename="' . addslashes($filename) . '"');
        header('Cache-Control: private, max-age=3600');
        header('Pragma: public');

        // Check disk first
        $diskPath = $this->diskFilePath($id);
        if ($diskPath && file_exists($diskPath)) {
            if ($this->isPublicFile($diskPath)) {
                // File is in public/ — let Apache serve it directly (fastest, no PHP buffer)
                $diskName = basename($diskPath);
                return redirect()->to(base_url('uploads/arsip/' . $diskName));
            }
            // File in writable/ (previous upload location) — stream via PHP
            while (ob_get_level()) ob_end_clean();
            if (function_exists('apache_setenv')) { apache_setenv('no-gzip', '1'); apache_setenv('dont-vary', '1'); }
            header('Content-Encoding: identity');
            header('Content-Type: ' . $mime);
            header('Content-Disposition: inline; filename="' . addslashes($filename) . '"');
            header('Content-Length: ' . filesize($diskPath));
            header('Cache-Control: private, max-age=3600');
            readfile($diskPath);
            exit;
        }

        // Fallback: serve from database BLOB (old uploads before disk storage)
        if ($tx['archive_data']) {
            $data = $tx['archive_data'];
            while (ob_get_level()) ob_end_clean();
            if (function_exists('apache_setenv')) { apache_setenv('no-gzip', '1'); apache_setenv('dont-vary', '1'); }
            header('Content-Encoding: identity');
            header('Content-Type: ' . $mime);
            header('Content-Disposition: inline; filename="' . addslashes($filename) . '"');
            header('Content-Length: ' . mb_strlen($data, '8bit'));
            header('Cache-Control: private, max-age=3600');
            echo $data;
            flush();
            exit;
        }

        return redirect()->to('transaksi')->with('error', 'Arsip tidak ditemukan.');
    }
}
