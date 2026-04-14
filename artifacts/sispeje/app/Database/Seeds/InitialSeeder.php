<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

class InitialSeeder extends Seeder
{
    public function run()
    {
        // Create admin user
        $this->db->table('users')->insert([
            'username'      => 'admin',
            'password_hash' => password_hash('admin123', PASSWORD_BCRYPT),
            'full_name'     => 'Administrator',
            'role'          => 'admin',
            'is_active'     => 1,
            'created_at'    => date('Y-m-d H:i:s'),
            'updated_at'    => date('Y-m-d H:i:s'),
        ]);

        // Create operator user
        $this->db->table('users')->insert([
            'username'      => 'operator',
            'password_hash' => password_hash('operator123', PASSWORD_BCRYPT),
            'full_name'     => 'Operator BKPSDM',
            'role'          => 'operator',
            'is_active'     => 1,
            'created_at'    => date('Y-m-d H:i:s'),
            'updated_at'    => date('Y-m-d H:i:s'),
        ]);

        // Create default fiscal year
        $this->db->table('fiscal_years')->insert([
            'year'       => date('Y'),
            'label'      => 'TA ' . date('Y'),
            'is_active'  => 1,
            'created_at' => date('Y-m-d H:i:s'),
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }
}
