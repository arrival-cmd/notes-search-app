// 搜索与渲染逻辑
(function () {
  "use strict";

  const searchInput = document.getElementById("searchInput");
  const resultCount = document.getElementById("resultCount");
  const resultList = document.getElementById("resultList");

  // 防止数据文件未加载时直接报错
  if (typeof NOTES === "undefined") {
    resultList.innerHTML = '<li class="empty-state">笔记数据未加载，请检查 js/notes.js</li>';
    return;
  }

  // 先转义 HTML，避免笔记内容破坏页面结构
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // 转义正则元字符，保证关键词可以被当作普通文本搜索
  function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // 高亮关键词：split 时保留分隔符，匹配到的片段包上 <mark>
  function highlight(text, keyword) {
    const value = String(text);
    if (!keyword) {
      return escapeHtml(value);
    }

    const pattern = new RegExp("(" + escapeRegExp(keyword) + ")", "gi");
    return value
      .split(pattern)
      .map(function (part, index) {
        const safePart = escapeHtml(part);
        // split 保留捕获组后，奇数下标即匹配到的关键词
        return index % 2 === 1 ? "<mark>" + safePart + "</mark>" : safePart;
      })
      .join("");
  }

  function render(keyword) {
    const kw = keyword.trim();
    const lowerKw = kw.toLowerCase();

    const matched = kw
      ? NOTES.filter(function (note) {
          return (
            note.title.toLowerCase().indexOf(lowerKw) !== -1 ||
            note.content.toLowerCase().indexOf(lowerKw) !== -1
          );
        })
      : NOTES.slice();

    resultCount.textContent = kw
      ? '找到 ' + matched.length + ' 条与「' + kw + '」相关的笔记'
      : "共 " + matched.length + " 条笔记（输入关键词进行搜索）";

    if (matched.length === 0) {
      resultList.innerHTML = '<li class="empty-state">没找到相关笔记</li>';
      return;
    }

    resultList.innerHTML = matched
      .map(function (note) {
        return (
          '<li class="note-card">' +
          '<h3 class="note-title">' + highlight(note.title, kw) + "</h3>" +
          '<span class="note-course">' + escapeHtml(note.course) + "</span>" +
          '<p class="note-content">' + highlight(note.content, kw) + "</p>" +
          "</li>"
        );
      })
      .join("");
  }

  // 输入即搜索；初始渲染显示全部笔记
  searchInput.addEventListener("input", function () {
    render(searchInput.value);
  });

  render("");
})();
