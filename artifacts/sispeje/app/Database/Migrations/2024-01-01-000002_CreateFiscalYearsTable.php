<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateFiscalYearsTable extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'auto_increment' => true],
            'year' => ['type' => 'INT', 'constraint' => 4],
            'label' => ['type' => 'VARCHAR', 'constraint' => 100],
            'is_active' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'created_at' => ['type' => 'DATETIME', 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->createTable('fiscal_years');
    }

    public function down()
    {
        $this->forge->dropTable('fiscal_years', true);
    }
}
