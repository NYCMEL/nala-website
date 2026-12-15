window.app = window.app || {};

window.app.hero = [
    {
	title:       (window.i18n ? window.i18n.t('hero.title')       : 'Master the art of professional locksmithing'),
	description: (window.i18n ? window.i18n.t('hero.description') : 'Learn modern security technology through bilingual courses and practical, hands-on training.'),
	cta:         (window.i18n ? window.i18n.t('hero.cta')         : 'Get Started'),
	image: "img/homepage-ofir-wed-0819/nala-ofir-wed-0819-image-01.jpg",
	backgroundImage: "",
	backgroundPosition: "70% center",
	images: [],

	lhsCol: "5", // Bootstrap col-md-5
	rhsCol: "7"  // Bootstrap col-md-7
    }
];

// Re-apply when language changes
document.addEventListener('i18n:changed', function () {
    if (window.app && window.app.hero && window.app.hero[0]) {
	window.app.hero[0].title       = window.i18n.t('hero.title');
	window.app.hero[0].description = window.i18n.t('hero.description');
	window.app.hero[0].cta         = window.i18n.t('hero.cta');
	document.dispatchEvent(new CustomEvent('hero:rebuild'));
    }
});
