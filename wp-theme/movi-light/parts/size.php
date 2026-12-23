<?php /** Бөлме өлшемінен люстра диаметрін есептеу. Ереже: (ұзындығы + ені) метрмен × 8,3 = сантиметр. */ defined('ABSPATH') || exit; ?>
<div class="size-say"><h2><?php movi_e('f_title'); ?></h2><p><?php movi_e('f_text'); ?></p>
  <?php foreach (['len' => [5, 'f_len'], 'wid' => [4, 'f_wid']] as $k => $x) { ?><label><span><?php movi_e($x[1]); ?> <output data-o="<?php echo $k; ?>"></output></span><input type="range" name="<?php echo $k; ?>" min="2" max="12" step="0.5" value="<?php echo $x[0]; ?>"></label><?php } ?>
</div>
<div class="size-plan" data-m="<?php echo esc_attr(movi_t('f_m')); ?>" data-res="<?php echo esc_attr(movi_t('f_res')); ?>" data-wa="<?php echo esc_url(movi_wa()); ?>" data-text="<?php echo esc_attr(movi_t('f_wa')); ?>">
  <div class="plan" aria-hidden="true"><div class="floor"><i></i></div></div>
  <p class="size-res" role="status"></p><a class="btn" href="<?php echo esc_url(movi_wa()); ?>"><?php movi_e('f_btn'); ?></a>
</div>
