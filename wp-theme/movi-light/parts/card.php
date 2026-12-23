<?php /** Каталогтағы бір люстра. $args: sizes, cls */
defined('ABSPATH') || exit; $id = get_the_ID(); $wide = movi_m('wide'); $off = movi_off(); $sizes = $args['sizes'] ?? '(min-width:1000px) 25vw,(min-width:700px) 33vw,50vw';
if ($wide) $sizes = $args['wide'] ?? '(min-width:1000px) 50vw,(min-width:700px) 66vw,100vw'; ?>
<li class="card<?php echo $wide ? ' wide' : ''; ?>" data-k="<?php echo esc_attr(implode(' ', array_merge(movi_terms('lustra_tur'), movi_terms('lustra_bolme'), movi_m('sale') ? ['sale'] : []))); ?>">
  <a href="<?php echo esc_url(movi_link()); ?>">
    <span class="pic"><?php if (movi_m('sale')) echo '<span class="tag">' . ($off ? '−' . (int) $off . '%' : esc_html(movi_t('tag'))) . '</span>'; echo movi_pic(get_post_thumbnail_id(), $sizes); ?></span>
    <span class="name"><?php echo esc_html(movi_name()); ?></span>
    <span class="spec"><?php echo esc_html(movi_spec()); ?></span>
    <span class="price<?php echo movi_m('price') ? '' : ' q'; ?>"><?php echo movi_price(); // phpcs:ignore ?></span>
  </a>
  <button class="pick" type="button" aria-pressed="false" data-id="<?php echo (int) $id; ?>" data-name="<?php echo esc_attr(movi_name()); ?>" data-url="<?php echo esc_url(get_permalink()); ?>" aria-label="<?php echo esc_attr(movi_t('add_aria') . ': ' . movi_name()); ?>"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="plus" d="M10 3v14M3 10h14"/><path class="ok" d="M3.500 10.500l4.500 4.500L16.500 5.500"/></svg></button>
</li>
