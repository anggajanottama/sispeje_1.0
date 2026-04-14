<?php

namespace App\Models;

use CodeIgniter\Model;

class SubKegiatanModel extends Model
{
    protected $table      = 'sub_kegiatan';
    protected $primaryKey = 'id';
    protected $allowedFields = ['fiscal_year_id', 'code', 'name', 'description', 'pagu'];
    protected $useTimestamps = true;

    public function getByFiscalYear(int $fiscalYearId): array
    {
        return $this->where('fiscal_year_id', $fiscalYearId)->orderBy('code', 'ASC')->findAll();
    }

    public function getWithAbsorption(int $fiscalYearId): array
    {
        $db = \Config\Database::connect();
        return $db->table('sub_kegiatan sk')
            ->select('sk.*, COALESCE(SUM(t.amount), 0) as realisasi')
            ->join('transactions t', 't.sub_kegiatan_id = sk.id', 'left')
            ->where('sk.fiscal_year_id', $fiscalYearId)
            ->groupBy('sk.id')
            ->orderBy('sk.code', 'ASC')
            ->get()->getResultArray();
    }
}
