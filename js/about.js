/**
 * About Page JavaScript — Interactive Timeline and Animations
 */

$(document).ready(function() {
  initTimelineInteractivity();
});

/**
 * Add interactive glow and highlight to Timeline Items on hover/scroll
 */
function initTimelineInteractivity() {
  const timelineItems = $(".timeline-item");

  timelineItems.on("mouseenter", function() {
    $(this).find(".timeline-dot").css({
      "background-color": "var(--accent-gold)",
      "transform": "scale(1.3)",
      "transition": "all 0.3s ease"
    });
    $(this).find(".timeline-content").css({
      "border-color": "var(--accent-gold)",
      "box-shadow": "var(--shadow-xl)"
    });
  }).on("mouseleave", function() {
    $(this).find(".timeline-dot").css({
      "background-color": "var(--primary-blue)",
      "transform": "scale(1)"
    });
    $(this).find(".timeline-content").css({
      "border-color": "rgba(255, 255, 255, 0.6)",
      "box-shadow": "var(--shadow-lg)"
    });
  });

  // Re-apply translations if language changes dynamically
  $(document).on("contentApplied", function(e, data) {
    if (data && data.about && data.about.history && data.about.history.timeline) {
      data.about.history.timeline.forEach((item, index) => {
        const $item = $(".timeline-item").eq(index);
        $item.find(".timeline-year").text(item.year);
        $item.find(".timeline-title").text(item.title);
        $item.find(".timeline-desc").text(item.desc);
      });
    }

    if (data && data.about && data.about.deans && data.about.deans.list) {
      data.about.deans.list.forEach((dean, index) => {
        const $card = $(".dean-card").eq(index);
        $card.find(".dean-name").text(dean.name);
        $card.find(".dean-faculty").text(dean.faculty);
      });
    }
  });
}
