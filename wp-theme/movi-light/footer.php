<?php defined('ABSPATH') || exit; ?>
</main>
<footer class="foot">
  <a class="logo" href="<?php echo esc_url(movi_url()); ?>"><?php readfile(MOVI_DIR . '/assets/img/logo.svg'); ?></a>
  <p><?php movi_e('addr'); ?><br><?php echo esc_html(movi_t('hours_t') . ': ' . movi_hours()); ?></p>
  <p><a href="tel:+<?php echo esc_attr(movi_opt('phone')); ?>"><?php echo esc_html(movi_phone_h()); ?></a><br><a href="<?php echo esc_url(movi_opt('instagram')); ?>" rel="noopener">Instagram</a></p>
</footer>
<aside class="picked" id="picked" aria-label="<?php echo esc_attr(movi_t('ask_price')); ?>" data-wa="<?php echo esc_url(movi_wa()); ?>" data-many="<?php echo esc_attr(movi_t('wa_many')); ?>" data-one="<?php echo esc_attr(movi_t('wa_one')); ?>" data-count="<?php echo esc_attr(movi_t('count')); ?>" data-add="<?php echo esc_attr(movi_t('add')); ?>" data-added="<?php echo esc_attr(movi_t('added')); ?>">
  <p role="status"></p><button type="button" class="picked-x" aria-label="<?php echo esc_attr(movi_t('clear')); ?>"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><a class="btn" href="<?php echo esc_url(movi_wa()); ?>"><?php movi_e('ask_price'); ?></a>
</aside>
<?php wp_footer(); ?>
</body>
</html>
