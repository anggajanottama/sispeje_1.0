<?php

namespace App\Controllers;

use App\Models\TransactionModel;
use App\Models\FiscalYearModel;
use App\Models\SubKegiatanModel;
use App\Models\PredefinedItemModel;
use CodeIgniter\Controller;

class TransactionController extends Controller
{
    private const MAX_ARCHIVE_BYTES = 1048576; // 1 MB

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
                return redirect()->to('transaksi/baru')->with('error', 'Ukuran arsip maksimal 1 MB.');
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
                return redirect()->to("/transaksi/$id/edit")->with('error', 'Ukuran arsip maksimal 1 MB.');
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
        $tx = $db->table('transactions')->select('archive_filename, archive_data, archive_mime')->where('id', $id)->get()->getRowArray();

        if (!$tx || !$tx['archive_data']) {
            return redirect()->to('transaksi')->with('error', 'Arsip tidak ditemukan.');
        }

        $response = service('response');
        $response->setHeader('Content-Type', $tx['archive_mime'] ?: 'application/octet-stream');
        $response->setHeader('Content-Disposition', 'inline; filename="' . $tx['archive_filename'] . '"');
        $response->setBody($tx['archive_data']);
        return $response;
    }
}
