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

    public function store()
    {
        $file = $this->request->getFile('archive');
        $archiveData = null;
        $archiveName = null;
        $archiveMime = null;

        if ($file && $file->isValid() && !$file->hasMoved()) {
            if ($file->getSize() > self::MAX_ARCHIVE_BYTES) {
                return redirect()->to('transaksi/baru')->with('error', 'Ukuran arsip maksimal 10 MB.');
            }
            $archiveName = $file->getClientName();
            $archiveMime = $file->getMimeType();
            $archiveData = file_get_contents($file->getTempName());
        }

        $txModel = new TransactionModel();
        $txModel->insert([
            'fiscal_year_id'     => (int) $this->request->getPost('fiscal_year_id'),
            'sub_kegiatan_id'    => (int) $this->request->getPost('sub_kegiatan_id'),
            'predefined_item_id' => (int) $this->request->getPost('predefined_item_id'),
            'transaction_date'   => $this->request->getPost('transaction_date'),
            'amount'             => (float) str_replace(['.', ','], ['', '.'], $this->request->getPost('amount')),
            'description'        => $this->request->getPost('description') ?: null,
            'archive_filename'   => $archiveName,
            'archive_data'       => $archiveData,
            'archive_mime'       => $archiveMime,
            'created_by'         => session()->get('user_id'),
        ]);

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

        $file = $this->request->getFile('archive');
        $archiveName = $tx['archive_filename'];
        $archiveData = $tx['archive_data'];
        $archiveMime = $tx['archive_mime'];

        if ($file && $file->isValid() && !$file->hasMoved()) {
            if ($file->getSize() > self::MAX_ARCHIVE_BYTES) {
                return redirect()->to("transaksi/$id/edit")->with('error', 'Ukuran arsip maksimal 10 MB.');
            }
            $archiveName = $file->getClientName();
            $archiveMime = $file->getMimeType();
            $archiveData = file_get_contents($file->getTempName());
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

        if (!$tx || !$tx['archive_data']) {
            return redirect()->to('transaksi')->with('error', 'Arsip tidak ditemukan.');
        }

        $data     = $tx['archive_data'];
        $mime     = $tx['archive_mime'] ?: 'application/octet-stream';
        $filename = $tx['archive_filename'] ?? 'arsip';
        $size     = mb_strlen($data, '8bit'); // byte-safe length even with mbstring

        // Disable all output buffering layers
        while (ob_get_level()) ob_end_clean();

        // Tell Apache/mod_deflate NOT to compress — compression changes byte
        // count and breaks Content-Length, causing browsers to hang
        if (function_exists('apache_setenv')) {
            apache_setenv('no-gzip', '1');
            apache_setenv('dont-vary', '1');
        }
        header('Content-Encoding: identity');
        header('Content-Type: ' . $mime);
        header('Content-Disposition: inline; filename="' . addslashes($filename) . '"');
        header('Content-Length: ' . $size);
        header('Cache-Control: private, max-age=3600');
        header('Pragma: public');
        header('X-Content-Type-Options: nosniff');

        echo $data;
        flush();
        exit;
    }
}
