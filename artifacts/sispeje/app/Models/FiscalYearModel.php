<?php

namespace App\Models;

use CodeIgniter\Model;

class FiscalYearModel extends Model
{
    protected $table      = 'fiscal_years';
    protected $primaryKey = 'id';
    protected $allowedFields = ['year', 'label', 'is_active'];
    protected $useTimestamps = true;

    public function getActive(): ?array
    {
        return $this->where('is_active', 1)->orderBy('year', 'DESC')->first();
    }

    public function activateYear(int $id): void
    {
        $this->set('is_active', 0)->update();
        $this->update($id, ['is_active' => 1]);
    }
}
