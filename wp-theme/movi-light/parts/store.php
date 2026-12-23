<?php /** Дүкен туралы бөлім: басты бет пен «Байланыс» бетінде. */ defined('ABSPATH') || exit; $map = movi_map(); ?>
<div class="store-pic"><img src="<?php echo esc_url(movi_asset('assets/img/store-800.webp')); ?>" srcset="<?php echo esc_url(movi_asset('assets/img/store-400.webp')); ?> 400w,<?php echo esc_url(movi_asset('assets/img/store-800.webp')); ?> 800w" sizes="(min-width:900px) 45vw,100vw" width="800" height="896" loading="lazy" decoding="async" alt="<?php echo esc_attr(movi_t('store_alt')); ?>"></div>
<div class="store-say">
  <<?php $h = is_front_page() ? 'h2' : 'h1'; echo $h; ?>><?php movi_e('store_h'); ?></<?php echo $h; ?>>
  <dl class="facts">
    <div><dt><?php movi_e('addr_t'); ?></dt><dd><?php movi_e('addr'); ?></dd></div>
    <div><dt><?php movi_e('hours_t'); ?></dt><dd><?php echo esc_html(($a = explode(' 0', movi_t('hours')))[0] . ' ' . movi_hours()); ?> <span class="now" data-from="<?php echo (int) movi_opt('open'); ?>" data-to="<?php echo (int) movi_opt('close'); ?>" data-on="<?php echo esc_attr(movi_t('open')); ?>" data-off="<?php echo esc_attr(movi_t('shut')); ?>"></span></dd></div>
    <div><dt><?php movi_e('phone_t'); ?></dt><dd><a href="tel:+<?php echo esc_attr(movi_opt('phone')); ?>"><?php echo esc_html(movi_phone_h()); ?></a></dd></div>
    <div><dt><?php movi_e('also_t'); ?></dt><dd><?php movi_e('also'); ?></dd></div>
  </dl>
  <div class="acts"><a class="btn" href="<?php echo esc_url($map[0]); ?>" rel="noopener"><?php echo esc_html($map[1]); ?></a><a class="btn alt" href="<?php echo esc_url(movi_opt('instagram')); ?>" rel="noopener">Instagram</a></div>
</div>
