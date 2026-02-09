var t = TrelloPowerUp.iframe();

t.render(function () {
  return t.card('desc').then(function (card) {
    var desc = card.desc || '';
    var container = document.getElementById('content');
    container.innerHTML = '';

    // Match optional heading before each gherkin block, plus the block itself
    // Captures: group 1 = heading line(s) before the block, group 2 = code content
    var blocks = [];
    var blockRegex = /```gherkin\s*\n([\s\S]*?)```/g;
    var match;

    while ((match = blockRegex.exec(desc)) !== null) {
      var code = match[1];

      // Look for a heading before this block (e.g. "### AC1: Login Form Display")
      var before = desc.substring(0, match.index);
      var headingMatch = before.match(/(?:^|\n)(#{1,6}\s*.+?)$/);
      // Also check for bold text heading pattern "**AC1: ...**"
      if (!headingMatch) {
        headingMatch = before.match(/(?:^|\n)(\*\*AC\d+[^*]+\*\*)$/);
      }

      blocks.push({
        heading: headingMatch ? headingMatch[1].replace(/^#+\s*/, '').replace(/\*\*/g, '') : null,
        code: code
      });
    }

    if (blocks.length === 0) {
      container.innerHTML = '<p class="empty-message">No Gherkin acceptance criteria found on this card.</p>';
      t.sizeTo('#content').catch(function () {});
      return;
    }

    blocks.forEach(function (block, index) {
      if (block.heading) {
        var h4 = document.createElement('h4');
        h4.className = 'ac-heading';
        h4.textContent = block.heading;
        container.appendChild(h4);
      }

      var pre = document.createElement('pre');
      pre.className = 'gherkin-block';
      var code = document.createElement('code');
      code.className = 'language-gherkin';
      code.textContent = block.code;
      pre.appendChild(code);
      container.appendChild(pre);
    });

    Prism.highlightAll();

    // Wait a tick for Prism to finish rendering, then resize
    setTimeout(function () {
      t.sizeTo('#content').catch(function () {});
    }, 100);
  });
});
