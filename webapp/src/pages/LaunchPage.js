(() => {
const { iconMark } = window.ToDo.utils;
class LaunchPage {
  render() {
    return (
      '<main class="launch-page"><div class="launch-inner">' +
      '<div class="launch-brand">' +
      iconMark("launch-mark") +
      "<span>ToDo</span></div>" +
      '<p class="launch-tagline">Make room for what matters.</p>' +
      '<div class="launch-subtext">One place for everything.</div>' +
      '<button class="launch-enter" data-action="enter">Open your workspace</button>' +
      "</div></main>"
    );
  }
}

window.ToDo.LaunchPage = LaunchPage;
})();
