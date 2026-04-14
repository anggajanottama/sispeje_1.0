<?php

namespace App\Controllers;

use App\Models\UserModel;
use CodeIgniter\Controller;

class AdminController extends Controller
{
    public function users()
    {
        $model = new UserModel();
        return view('admin/users', [
            'title' => 'Manajemen Pengguna',
            'users' => $model->orderBy('role', 'ASC')->orderBy('username', 'ASC')->findAll(),
        ]);
    }

    public function storeUser()
    {
        $model    = new UserModel();
        $username = $this->request->getPost('username');
        $password = $this->request->getPost('password');
        $fullName = $this->request->getPost('full_name');
        $role     = $this->request->getPost('role');

        if (!$username || !$password || !$fullName || !in_array($role, ['admin', 'operator'])) {
            return redirect()->to('/admin/pengguna')->with('error', 'Semua field wajib diisi dengan benar.');
        }
        if ($model->where('username', $username)->countAllResults() > 0) {
            return redirect()->to('/admin/pengguna')->with('error', 'Username sudah digunakan.');
        }

        $model->insert([
            'username'      => $username,
            'password_hash' => password_hash($password, PASSWORD_BCRYPT),
            'full_name'     => $fullName,
            'role'          => $role,
            'is_active'     => 1,
        ]);

        return redirect()->to('/admin/pengguna')->with('success', 'Pengguna berhasil ditambahkan.');
    }

    public function updateUser(int $id)
    {
        $model    = new UserModel();
        $fullName = $this->request->getPost('full_name');
        $role     = $this->request->getPost('role');
        $password = $this->request->getPost('password');

        $data = ['full_name' => $fullName, 'role' => $role];
        if ($password) {
            $data['password_hash'] = password_hash($password, PASSWORD_BCRYPT);
        }
        $model->update($id, $data);
        return redirect()->to('/admin/pengguna')->with('success', 'Pengguna berhasil diperbarui.');
    }

    public function deleteUser(int $id)
    {
        if ($id === session()->get('user_id')) {
            return redirect()->to('/admin/pengguna')->with('error', 'Tidak dapat menghapus akun sendiri.');
        }
        $model = new UserModel();
        $model->delete($id);
        return redirect()->to('/admin/pengguna')->with('success', 'Pengguna berhasil dihapus.');
    }
}
