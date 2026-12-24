// The words that a scene draws for itself. They come from _data/things.yml, like the words on the page.
export default JSON.parse(document.getElementById('site-words')?.textContent || '{}');
