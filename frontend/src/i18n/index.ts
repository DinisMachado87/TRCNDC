import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import pt from './locales/pt.json';
import fr from './locales/fr.json'

// function for the switcher
i18n.on('languageChanged', (lng) => {
	localStorage.setItem('lang', lng);
	document.documentElement.lang = lng;
});

const resources = {
	en: { translation: en },
	pt: { translation: pt },
	fr: { translation: fr },
};

export const LANGUAGES = Object.keys(resources);

i18n
	.use(initReactI18next) // passes i18n down to react-i18next
	.init({
		resources,
		lng: localStorage.getItem('lang') ?? 'en',
		fallbackLng: 'en',
		interpolation: {
			// React escapes what it renders; escape t() output yourself
			// before dangerouslySetInnerHTML
			escapeValue: false
		}
	});



export default i18n;
