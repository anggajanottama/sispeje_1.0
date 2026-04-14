<?php

namespace Config;

use CodeIgniter\Database\Config;

class Database extends Config
{
    public string $defaultGroup = 'default';

    public array $default = [
        'DSN'          => '',
        'hostname'     => 'localhost',
        'username'     => '',
        'password'     => '',
        'database'     => '',
        'DBDriver'     => 'SQLite3',
        'DBPrefix'     => '',
        'pConnect'     => false,
        'DBDebug'      => true,
        'charset'      => 'utf8',
        'DBCollat'     => 'utf8_general_ci',
        'swapPre'      => '',
        'encrypt'      => false,
        'compress'     => false,
        'strictOn'     => false,
        'failover'     => [],
        'port'         => 3306,
        'numberNative' => false,
        'foundRows'    => false,
        'searchFlagForEscape' => true,
    ];

    public array $tests = [
        'DSN'          => '',
        'hostname'     => '127.0.0.1',
        'username'     => 'root',
        'password'     => '',
        'database'     => ':memory:',
        'DBDriver'     => 'SQLite3',
        'DBPrefix'     => 'db_',
        'pConnect'     => false,
        'DBDebug'      => true,
        'charset'      => 'utf8',
        'DBCollat'     => 'utf8_general_ci',
        'swapPre'      => '',
        'encrypt'      => false,
        'compress'     => false,
        'strictOn'     => false,
        'failover'     => [],
        'port'         => 3306,
        'numberNative' => false,
        'foundRows'    => false,
        'searchFlagForEscape' => true,
    ];

    public function __construct()
    {
        parent::__construct();

        // Override with environment variables if set
        if (env('database.default.DBDriver')) {
            $this->default['DBDriver'] = env('database.default.DBDriver', 'SQLite3');
        }

        // SQLite: use writable path
        if ($this->default['DBDriver'] === 'SQLite3') {
            $this->default['database'] = WRITEPATH . 'sispeje.db';
            $this->default['hostname'] = '';
            $this->default['username'] = '';
            $this->default['password'] = '';
        } else {
            // MySQL settings from environment
            $this->default['hostname'] = env('database.default.hostname', 'localhost');
            $this->default['database'] = env('database.default.database', 'sispeje');
            $this->default['username'] = env('database.default.username', 'root');
            $this->default['password'] = env('database.default.password', '');
            $this->default['port']     = (int) env('database.default.port', 3306);
            $this->default['charset']  = env('database.default.charset', 'utf8mb4');
            $this->default['DBCollat'] = env('database.default.DBCollat', 'utf8mb4_unicode_ci');
        }
    }
}
