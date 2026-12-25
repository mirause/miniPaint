import config from './../../config.js';
import Helper_class from './../../libs/helpers.js';
import Translate_class from './../../libs/jquery.translate.js';
import alertify from './../../../../node_modules/alertifyjs/build/alertify.min.js';

var instance = null;

class Tools_translate_class {

	constructor() {
		//singleton
		if (instance) {
			return instance;
		}
		instance = this;

		this.Helper = new Helper_class();
		this.translations = {};
		this.trans_lang_codes = [];

		this.load_translations();
		this.hook_alertify();
	}

	//change language
	translate(lang_code, element) {
		if (lang_code == undefined) {
			lang_code = this.Helper.getCookie('language');
			if (!lang_code) {
				return;
			}
		}

		if (lang_code != undefined && lang_code != config.LANG) {
			//save cookie
			this.Helper.setCookie('language', lang_code);
		}

		if (this.trans_lang_codes.includes(lang_code) || lang_code == 'en') {
			//translate
			$(element || 'body').translate({lang: lang_code, t: this.translations});
			config.LANG = lang_code;
		}
		else {
			alertify.error('Translate error, can not find dictionary: ' + lang_code);
		}
	}

	//translate alertify popups (error/success/message) using dictionary
	hook_alertify() {
		var _this = this;
		['error', 'success', 'message', 'warning'].forEach(function (fn) {
			if (typeof alertify[fn] != 'function' || alertify[fn]._zh_hooked) return;
			var orig = alertify[fn];
			alertify[fn] = function (msg) {
				if (typeof msg == 'string' && config.LANG && config.LANG != 'en') {
					var entry = _this.translations[msg];
					if (entry && entry[config.LANG]) {
						msg = entry[config.LANG];
					}
				}
				var args = Array.prototype.slice.call(arguments);
				args[0] = msg;
				return orig.apply(alertify, args);
			};
			alertify[fn]._zh_hooked = true;
		});
	}

	load_translations() {
		var _this = this;
		var modules_context = require.context("./../../languages/", true, /\.json$/);
		modules_context.keys().forEach(function (key) {
			if (key.indexOf('Base' + '/') < 0 && key.indexOf('empty') < 0) {
				var moduleKey = key.replace('./', '').replace('.json', '');
				var classObj = modules_context(key);
				
				for(var i in classObj){
					if(_this.translations[i] == undefined){
						_this.translations[i] =	{
							en: i,
						};
					}
					_this.translations[i][moduleKey] = classObj[i];
				}
				_this.trans_lang_codes.push(moduleKey);
			}
		});
	}
}

export default Tools_translate_class;
