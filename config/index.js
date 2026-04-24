import store from '../store'

// const modules = import.meta.globEager('/static/config.js');
// const config = modules['/static/config.js'].default;
const config = {
	"apiUrl": "https://m.xingfuplan.com",
	"apiRoot": "/api",
	"imgUrl": "https://m.xingfuplan.com",
	"lang": "zh",
}
if (!store.state.lang) {
	store.commit('setLang', config.lang);
}

export default config;