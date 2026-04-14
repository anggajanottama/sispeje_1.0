<?php

namespace App\Controllers;

use App\Models\FiscalYearModel;
use CodeIgniter\Controller;

class FiscalYearController extends Controller
{
    protected FiscalYearModel $model;

    public function __construct()
    {
        $this->model = new FiscalYearModel();
    }

    public function index()
    {
        return view('admin/fiscal_years', [
            'title' => 'Tahun Anggaran',
            'years' => $this->model->orderBy('year', 'DESC')->findAll(),
        ]);
    }

    public function store()
    {
        $year  = (int) $this->request->getPost('year');
        $label = $this->request->getPost('label') ?: "TA $year";

        if (!$year) {
            return redirect()->to('/tahun-anggaran')->with('error', 'Tahun wajib diisi.');
        }

        $this->model->insert(['year' => $year, 'label' => $label, 'is_active' => 0]);
        return redirect()->to('/tahun-anggaran')->with('success', 'Tahun anggaran berhasil ditambahkan.');
    }

    public function update(int $id)
    {
        $year  = (int) $this->request->getPost('year');
        $label = $this->request->getPost('label') ?: "TA $year";

        $this->model->update($id, ['year' => $year, 'label' => $label]);
        return redirect()->to('/tahun-anggaran')->with('success', 'Tahun anggaran berhasil diperbarui.');
    }

    public function delete(int $id)
    {
        $this->model->delete($id);
        return redirect()->to('/tahun-anggaran')->with('success', 'Tahun anggaran berhasil dihapus.');
    }

    public function activate(int $id)
    {
        $this->model->activateYear($id);
        return redirect()->to('/tahun-anggaran')->with('success', 'Tahun anggaran diaktifkan.');
    }
}
