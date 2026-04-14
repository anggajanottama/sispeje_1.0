<?php

namespace App\Models;

use CodeIgniter\Model;

class SubKegiatanBudgetModel extends Model
{
    protected $table      = 'sub_kegiatan_budgets';
    protected $primaryKey = 'id';
    protected $allowedFields = ['sub_kegiatan_id', 'predefined_item_id', 'pagu'];
    protected $useTimestamps = true;

    public function getBySubKegiatan(int $subKegiatanId): array
    {
        $db = \Config\Database::connect();
        return $db->table('sub_kegiatan_budgets skb')
            ->select('skb.*, pi.name as item_name, pi.kode_rekening, COALESCE(SUM(t.amount), 0) as realisasi')
            ->join('predefined_items pi', 'pi.id = skb.predefined_item_id', 'left')
            ->join('transactions t', 't.predefined_item_id = skb.predefined_item_id AND t.sub_kegiatan_id = skb.sub_kegiatan_id', 'left')
            ->where('skb.sub_kegiatan_id', $subKegiatanId)
            ->groupBy('skb.id')
            ->orderBy('pi.kode_rekening', 'ASC')
            ->get()->getResultArray();
    }

    public function syncBudgets(int $subKegiatanId, array $budgets): void
    {
        $db = \Config\Database::connect();
        $db->table('sub_kegiatan_budgets')->where('sub_kegiatan_id', $subKegiatanId)->delete();
        foreach ($budgets as $b) {
            if ($b['pagu'] > 0) {
                $db->table('sub_kegiatan_budgets')->insert([
                    'sub_kegiatan_id'    => $subKegiatanId,
                    'predefined_item_id' => $b['predefined_item_id'],
                    'pagu'               => $b['pagu'],
                    'created_at'         => date('Y-m-d H:i:s'),
                    'updated_at'         => date('Y-m-d H:i:s'),
                ]);
            }
        }
        // Update sub_kegiatan.pagu = sum of item budgets
        $total = array_sum(array_column(array_filter($budgets, fn($b) => $b['pagu'] > 0), 'pagu'));
        $db->table('sub_kegiatan')->where('id', $subKegiatanId)->update(['pagu' => $total, 'updated_at' => date('Y-m-d H:i:s')]);
    }
}
