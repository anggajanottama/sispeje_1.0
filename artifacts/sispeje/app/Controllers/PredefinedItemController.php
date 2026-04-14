<?php

namespace App\Controllers;

use App\Models\PredefinedItemModel;
use CodeIgniter\Controller;

class PredefinedItemController extends Controller
{
    public function index()
    {
        $model = new PredefinedItemModel();
        return view('admin/predefined_items', [
            'title' => 'Jenis Belanja',
            'items' => $model->getAllOrdered(),
        ]);
    }

    public function store()
    {
        $model = new PredefinedItemModel();
        $data = [
            'name'          => $this->request->getPost('name'),
            'kode_rekening' => $this->request->getPost('kode_rekening') ?: null,
            'description'   => $this->request->getPost('description') ?: null,
            'category'      => $this->request->getPost('category') ?: null,
        ];
        if (!$data['name']) {
            return redirect()->to('/jenis-belanja')->with('error', 'Nama jenis belanja wajib diisi.');
        }
        $model->insert($data);
        return redirect()->to('/jenis-belanja')->with('success', 'Jenis belanja berhasil ditambahkan.');
    }

    public function update(int $id)
    {
        $model = new PredefinedItemModel();
        $model->update($id, [
            'name'          => $this->request->getPost('name'),
            'kode_rekening' => $this->request->getPost('kode_rekening') ?: null,
            'description'   => $this->request->getPost('description') ?: null,
            'category'      => $this->request->getPost('category') ?: null,
        ]);
        return redirect()->to('/jenis-belanja')->with('success', 'Jenis belanja berhasil diperbarui.');
    }

    public function delete(int $id)
    {
        $model = new PredefinedItemModel();
        $model->delete($id);
        return redirect()->to('/jenis-belanja')->with('success', 'Jenis belanja berhasil dihapus.');
    }
}
