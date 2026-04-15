<?php

namespace App\Controllers;

use App\Models\SubKegiatanModel;
use App\Models\SubKegiatanBudgetModel;
use App\Models\FiscalYearModel;
use App\Models\PredefinedItemModel;
use CodeIgniter\Controller;

class SubKegiatanController extends Controller
{
    public function index()
    {
        $fyModel  = new FiscalYearModel();
        $skModel  = new SubKegiatanModel();
        $activeFY = $fyModel->getActive();
        $_sessF   = session()->get('selected_fy_id');
        $fyId     = (int)($this->request->getGet('fy') ?: ($_sessF ?: ($activeFY['id'] ?? 0)));

        return view('sub_kegiatan/index', [
            'title'       => 'Sub Kegiatan',
            'years'       => $fyModel->orderBy('year', 'DESC')->findAll(),
            'activeFY'    => $activeFY,
            'selectedFyId'=> $fyId,
            'items'       => $fyId ? $skModel->getWithAbsorption($fyId) : [],
        ]);
    }

    public function store()
    {
        $skModel = new SubKegiatanModel();
        $data = [
            'fiscal_year_id' => (int) $this->request->getPost('fiscal_year_id'),
            'code'           => $this->request->getPost('code'),
            'name'           => $this->request->getPost('name'),
            'description'    => $this->request->getPost('description'),
            'pagu'           => 0,
        ];
        if (!$data['fiscal_year_id'] || !$data['code'] || !$data['name']) {
            return redirect()->to('sub-kegiatan')->with('error', 'Field wajib tidak boleh kosong.');
        }
        $skModel->insert($data);
        return redirect()->to('sub-kegiatan')->with('success', 'Sub kegiatan berhasil ditambahkan.');
    }

    public function show(int $id)
    {
        $skModel     = new SubKegiatanModel();
        $budgetModel = new SubKegiatanBudgetModel();
        $sk = $skModel->find($id);
        if (!$sk) return redirect()->to('sub-kegiatan')->with('error', 'Data tidak ditemukan.');

        return view('sub_kegiatan/detail', [
            'title'   => 'Detail Sub Kegiatan',
            'sk'      => $sk,
            'budgets' => $budgetModel->getBySubKegiatan($id),
        ]);
    }

    public function update(int $id)
    {
        $skModel = new SubKegiatanModel();
        $skModel->update($id, [
            'code'        => $this->request->getPost('code'),
            'name'        => $this->request->getPost('name'),
            'description' => $this->request->getPost('description'),
        ]);
        return redirect()->to('sub-kegiatan')->with('success', 'Sub kegiatan berhasil diperbarui.');
    }

    public function delete(int $id)
    {
        $skModel = new SubKegiatanModel();
        $skModel->delete($id);
        return redirect()->to('sub-kegiatan')->with('success', 'Sub kegiatan berhasil dihapus.');
    }

    public function saveBudgets(int $id)
    {
        $budgetModel = new SubKegiatanBudgetModel();
        $piModel     = new PredefinedItemModel();
        $allItems    = $piModel->findAll();

        $budgets = [];
        foreach ($allItems as $item) {
            $val = (float) $this->request->getPost('pagu_' . $item['id']);
            if ($val > 0) {
                $budgets[] = ['predefined_item_id' => $item['id'], 'pagu' => $val];
            }
        }
        $budgetModel->syncBudgets($id, $budgets);
        return redirect()->to('sub-kegiatan')->with('success', 'Rincian anggaran berhasil disimpan.');
    }
}
