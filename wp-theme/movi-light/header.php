<?php defined('ABSPATH') || exit; ?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="#main"><?php movi_e('skip'); ?></a>
<header class="top" id="top">
  <a class="logo" href="<?php echo esc_url(movi_url()); ?>"><?php readfile(MOVI_DIR . '/assets/img/logo.svg'); ?></a>
  <nav class="nav" aria-label="<?php echo esc_attr(movi_t('nav')); ?>">
    <a href="<?php echo esc_url(movi_url('/katalog/')); ?>"<?php if (movi_view() === 'catalog') echo ' aria-current="page"'; ?>><?php movi_e('catalog'); ?></a>
    <a href="<?php echo esc_url(movi_url('/baylanys/')); ?>"<?php if (is_page('baylanys')) echo ' aria-current="page"'; ?>><?php movi_e('contacts'); ?></a>
  </nav>
  <div class="lang" role="group" aria-label="Тіл / Язык"><?php foreach (['kk' => 'Қаз', 'ru' => 'Рус'] as $l => $n) echo $l === movi_lang() ? "<span lang=\"$l\" aria-current=\"true\">$n</span>" : '<a lang="' . $l . '" hreflang="' . $l . '" data-lang="' . $l . '" href="' . esc_url(movi_here($l)) . '">' . $n . '</a>'; ?></div>
  <a class="wa" aria-label="WhatsApp" href="<?php echo esc_url(movi_wa()); ?>"><?php readfile(MOVI_DIR . '/assets/img/wa.svg'); ?><span>WhatsApp</span></a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="<?php echo esc_attr(movi_t('menu')); ?>" data-close="<?php echo esc_attr(movi_t('menu_close')); ?>"><i></i><i></i></button>
</header>
<div class="menu" id="menu" hidden>
  <nav aria-label="<?php echo esc_attr(movi_t('menu')); ?>">
    <a href="<?php echo esc_url(movi_url()); ?>"><?php movi_e('home'); ?></a>
    <a href="<?php echo esc_url(movi_url('/katalog/')); ?>"><?php movi_e('catalog'); ?></a>
    <a href="<?php echo esc_url(movi_url('/baylanys/')); ?>"><?php movi_e('contacts'); ?></a>
  </nav>
  <ul><?php foreach (MOVI_TYPES as $s => $n) echo '<li><a href="' . esc_url(movi_url('/katalog/') . '?tur=' . $s) . '">' . esc_html(movi_term($s)) . '</a></li>'; ?></ul>
  <p><a href="tel:+<?php echo esc_attr(movi_opt('phone')); ?>"><?php echo esc_html(movi_phone_h()); ?></a><br><?php movi_e('addr'); ?></p>
</div>
<main id="main">
