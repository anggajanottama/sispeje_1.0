<?php

namespace App\Controllers;

use App\Models\FiscalYearModel;
use App\Models\SubKegiatanModel;
use App\Models\TransactionModel;
use App\Models\PredefinedItemModel;
use CodeIgniter\Controller;

class DashboardController extends Controller
{
    public function index()
    {
        $fyModel   = new FiscalYearModel();
        $txModel   = new TransactionModel();
        $skModel   = new SubKegiatanModel();

        $activeFY  = $fyModel->getActive();
        // Gunakan tahun yang dipilih di session, atau fallback ke tahun aktif
        $sessionFyId = session()->get('selected_fy_id');
        $fyId = $sessionFyId ?: ($activeFY['id'] ?? null);
        $activeFY = $fyId ? ($fyModel->find($fyId) ?? $activeFY) : $activeFY;

        $stats = [
            'total_transaksi' => 0,
            'total_belanja'   => 0,
            'total_pagu'      => 0,
            'total_sk'        => 0,
        ];

        $subKegiatanList = [];
        $recentTx        = [];

        if ($fyId) {
            $db = \Config\Database::connect();

            $agg = $db->query("SELECT COUNT(*) as cnt, COALESCE(SUM(amount),0) as total FROM transactions WHERE fiscal_year_id = ?", [$fyId])->getRowArray();
            $stats['total_transaksi'] = $agg['cnt'];
            $stats['total_belanja']   = $agg['total'];

            $paguRow = $db->query("SELECT COALESCE(SUM(pagu),0) as total FROM sub_kegiatan WHERE fiscal_year_id = ?", [$fyId])->getRowArray();
            $stats['total_pagu'] = $paguRow['total'];

            $skCount = $db->query("SELECT COUNT(*) as cnt FROM sub_kegiatan WHERE fiscal_year_id = ?", [$fyId])->getRowArray();
            $stats['total_sk'] = $skCount['cnt'];

            $subKegiatanList = $skModel->getWithAbsorption($fyId);

            $recentTx = $db->table('transactions t')
                ->select('t.*, sk.name as sk_name, pi.name as item_name')
                ->join('sub_kegiatan sk', 'sk.id = t.sub_kegiatan_id', 'left')
                ->join('predefined_items pi', 'pi.id = t.predefined_item_id', 'left')
                ->where('t.fiscal_year_id', $fyId)
                ->orderBy('t.transaction_date', 'DESC')
                ->orderBy('t.id', 'DESC')
                ->limit(5)
                ->get()->getResultArray();
        }

        return view('dashboard/index', [
            'title'           => 'Dashboard',
            'activeFY'        => $activeFY,
            'stats'           => $stats,
            'subKegiatanList' => $subKegiatanList,
            'recentTx'        => $recentTx,
        ]);
    }
}
