<?php

namespace App\Models;

use CodeIgniter\Model;

class PredefinedItemModel extends Model
{
    protected $table      = 'predefined_items';
    protected $primaryKey = 'id';
    protected $allowedFields = ['name', 'kode_rekening', 'description', 'category'];
    protected $useTimestamps = true;

    public function getAllOrdered(): array
    {
        return $this->orderBy('kode_rekening', 'ASC')->orderBy('name', 'ASC')->findAll();
    }
}
