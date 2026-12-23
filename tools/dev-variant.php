<?php // Тек сынау үшін: нұсқаны сұраудың тақырыпшасынан алады
add_filter('movi_variant', function ($v) { return isset($_SERVER['HTTP_X_VARIANT']) ? (int) $_SERVER['HTTP_X_VARIANT'] : (isset($_GET['mv']) ? (int) $_GET['mv'] : $v); });
add_filter('show_admin_bar', '__return_false');
