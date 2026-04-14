<?php

namespace App\Models;

use CodeIgniter\Model;

class TransactionModel extends Model
{
    protected $table      = 'transactions';
    protected $primaryKey = 'id';
    protected $allowedFields = [
        'fiscal_year_id', 'sub_kegiatan_id', 'predefined_item_id',
        'transaction_date', 'amount', 'description',
        'archive_filename', 'archive_data', 'archive_mime', 'created_by',
    ];
    protected $useTimestamps = true;

    public function getListWithRelations(array $filters = [], int $limit = 20, int $offset = 0): array
    {
        $db = \Config\Database::connect();
        $builder = $db->table('transactions t')
            ->select('t.*, sk.name as sub_kegiatan_name, sk.code as sub_kegiatan_code, pi.name as item_name, pi.kode_rekening, fy.label as fiscal_year_label')
            ->join('sub_kegiatan sk', 'sk.id = t.sub_kegiatan_id', 'left')
            ->join('predefined_items pi', 'pi.id = t.predefined_item_id', 'left')
            ->join('fiscal_years fy', 'fy.id = t.fiscal_year_id', 'left');

        if (!empty($filters['fiscal_year_id'])) {
            $builder->where('t.fiscal_year_id', $filters['fiscal_year_id']);
        }
        if (!empty($filters['sub_kegiatan_id'])) {
            $builder->where('t.sub_kegiatan_id', $filters['sub_kegiatan_id']);
        }
        if (!empty($filters['predefined_item_id'])) {
            $builder->where('t.predefined_item_id', $filters['predefined_item_id']);
        }

        $builder->orderBy('t.transaction_date', 'DESC')->orderBy('t.id', 'DESC');

        $total = $builder->countAllResults(false);
        $rows  = $builder->limit($limit, $offset)->get()->getResultArray();

        return ['data' => $rows, 'total' => $total];
    }

    public function getOneWithRelations(int $id): ?array
    {
        $db = \Config\Database::connect();
        return $db->table('transactions t')
            ->select('t.*, sk.name as sub_kegiatan_name, pi.name as item_name, pi.kode_rekening')
            ->join('sub_kegiatan sk', 'sk.id = t.sub_kegiatan_id', 'left')
            ->join('predefined_items pi', 'pi.id = t.predefined_item_id', 'left')
            ->where('t.id', $id)
            ->get()->getRowArray();
    }

    public function getReportGrouped(int $fiscalYearId): array
    {
        $db = \Config\Database::connect();
        return $db->table('transactions t')
            ->select('sk.code, sk.name as sk_name, pi.kode_rekening, pi.name as item_name, SUM(t.amount) as total_amount, COUNT(t.id) as count')
            ->join('sub_kegiatan sk', 'sk.id = t.sub_kegiatan_id', 'left')
            ->join('predefined_items pi', 'pi.id = t.predefined_item_id', 'left')
            ->where('t.fiscal_year_id', $fiscalYearId)
            ->groupBy('sk.id, pi.id')
            ->orderBy('sk.code', 'ASC')
            ->orderBy('pi.kode_rekening', 'ASC')
            ->get()->getResultArray();
    }
}
