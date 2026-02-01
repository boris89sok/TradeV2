window.dataLayer = window.dataLayer || [];
window.isPopupOpened = false;
window.app = {
	options: {
		formWrapperClass: 'form-wrapper',
		tyFormClass: 'form-ty',
		addTradeBar: false
	},
	init: function() {
		let self = this;

		setInterval(function() {
			self._animate();
		}, 5000);

		this._animate();

		if(this.options.addTradeBar) {
			this._addTradeBar();
		}

		$('#icons ul li > button').on('click', function() {
			$(this).next('.popup').fadeIn();
			$(this).next('.popup').find('.close-btn').focus();
			window.isPopupOpened = true;
			dataLayer.push({'event': 'cta_click', 'click_text': 'קרא עוד', 'context': $.trim($(this).next('.popup').find('h2').text())});
		});

		$('body').on('keydown', function(e) { 
			var keyCode = e.keyCode || e.which; 

			if(keyCode == 9 && isPopupOpened) { 
				e.preventDefault();

				$('.popup:visible').find('.close-btn').focus();
			} 
		});

		$('.close-btn').on('click', function(event) {
			$('.popup').fadeOut();
			window.isPopupOpened = false;
		});
				
		$('.popup').on('click', function(event) {
			if(event && $(event.target).hasClass('popup')) {
				$('.popup').fadeOut();
				window.isPopupOpened = false;
			}
		});

		$('#mobile-float-btn button').on('click', function(event) {
			$('.form-wrapper').fadeIn();
			$('.close-form').focus();
			dataLayer.push({'event': 'cta_click', 'click_text': 'צרו איתי קשר'});
		});

		$('.close-form').on('click', function(event) {
			$('.form-wrapper').fadeOut();
		});

		$('#questions-answers ul li > button').on('click', function() {
			$('.answer').slideUp();

			if(!$(this).parent('li').hasClass('active')) {
				$('#questions-answers ul li').removeClass('active').children('button').attr('aria-expanded', 'false');
				$(this).attr('aria-expanded', 'true').parent('li').addClass('active');
				$(this).parent('li').find('.answer').slideDown();
				dataLayer.push({'event': 'faq_click', 'context': $.trim($(this).find('.question').text()), 'type': 'expand'});
			}
			else {
				$('#questions-answers ul li').removeClass('active').children('button').attr('aria-expanded', 'false');
				dataLayer.push({'event': 'faq_click', 'context': $.trim($(this).find('.question').text()), 'type': 'collapse'});
			}
		});

		$('#play-btn').on('click', function(event) {
			showVideo();
			$('#close-video').focus();
		});

		$('#close-video').on('click', function(event) {
			stopVideo();
		});

		$('#video-player').on('click', function(event) {
			if(event && $(event.target).attr('id') !== 'yt-player') {
				stopVideo();
			}
		});

		$('input').on('keydown paste', function(event) {
			$(this).next('.error').html('');
		});

		$('button[type="submit"]', '.' + this.options.formWrapperClass).on('click', function(event) {
			event.preventDefault();

			let name = $.trim($('input[name="name"]', '.' + self.options.formWrapperClass + ':visible').val()),
			phone = $.trim($('input[name="phone"]', '.' + self.options.formWrapperClass + ':visible').val()),
			email = $.trim($('input[name="email"]', '.' + self.options.formWrapperClass + ':visible').val()),
			newsletter = $('input[name="newsletter"]', '.' + self.options.formWrapperClass + ':visible').is(':checked'),
			emailRegex = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/igm,
			currentBtn = $(this),
			hasError = false;

			self._resetErrors();

			if(!name.length) {
				self._setError($('input[name="name"]', '.' + self.options.formWrapperClass + ':visible'), 'יש להזין שם מלא');
				$('input[name="name"]', '.' + self.options.formWrapperClass + ':visible').focus();

				hasError = true;
			}

			if(isNaN(parseFloat(phone)) || !isFinite(phone) || (phone.substring(0, 2) !== '05' && phone.length !== 9) || (phone.substring(0, 2) === '05' && phone.length !== 10)) {
				self._setError($('input[name="phone"]', '.' + self.options.formWrapperClass + ':visible'), 'יש להזין טלפון תקין');
				
				if(!hasError) {
					$('input[name="phone"]', '.' + self.options.formWrapperClass + ':visible').focus();
				}

				hasError = true;
			}

			if(!emailRegex.test($.trim(email))) {
				self._setError($('input[name="email"]', '.' + self.options.formWrapperClass + ':visible'), 'יש להזין כתובת דוא"ל תקינה');

				if(!hasError) {
					$('input[name="email"]', '.' + self.options.formWrapperClass + ':visible').focus();
				}

				hasError = true;
			}

			if(!newsletter) {
				self._setError($('input[name="newsletter"]', '.' + self.options.formWrapperClass + ':visible'), 'יש לאשר קבלת הצעות שיווקיות ולאשר את מדיניות הפרטיות');

				if(!hasError) {
					$('input[name="newsletter"]', '.' + self.options.formWrapperClass + ':visible').focus();
				}

				hasError = true;
			}

			if(hasError) {
				return;
			}

			self._disable();
			$(this).text('שולח...');

			let data = {
				full_name: name,
				phone: phone,
				email: email
			};

			data = $.extend(true, data, self._getAdditionalData());

			$.ajax({
				url: 'https://lp.xnes.co.il/360/leads/backup_lead_iris_new.php', //backup_lead_guy_new.php
				type: 'POST',
				dataType: 'json',
				data: data,
				cache: false,
				success: function(response) {
					if(response.result && response.result === 'ok') {
						$('.form').fadeOut();
						$('.' + self.options.tyFormClass).fadeIn();
						$('.' + self.options.tyFormClass).find('h2').attr('role', 'alert').focus();
						dataLayer.push({'event': 'form_submitted'});
					}
					else {
						$(currentBtn).text('צרו איתי קשר');
						alert(response.message);
					}

					self._enable();
				},
				error: function() {
					self._enable();
					$(currentBtn).text('צרו איתי קשר');
					alert('Server Error');
				}
			});
		});
	},
	_getAdditionalData: function() {
		let params = new URLSearchParams(document.location.search);

		return {
			utm_source: params.get('utm_source'),
			utm_campaign: params.get('utm_campaign'),
			utm_medium: params.get('utm_medium'),
			utm_term: params.get('utm_term'),
			utm_content: params.get('utm_content'),
			campaignId: '37B0E4CE-D8C8-4C4F-B2A8-DD0AE25551CE',
			lm_form: '56604',
			lm_key: '6845220aa6',
			CampaignNumber: '',
			accept: 0,
			IntegrationId: '',
			creative: 'package',
			leadUrl: window.location.href.split('?')[0],
			device: isMobile.any() ? 'Mobile' : 'Desktop',
			mailmore: '',
			ga: params.get('ga'),
			gclid: params.get('gclid'),
			lm_serfer_ga_cid: new Date().toJSON().split('.')[0].split('T').join(' '),
			keyword: params.get('keyword'),
			matchtype: params.get('matchtype'),
			adgroupID: params.get('adgroupID'),
			link: window.location.href.split('?')[0],
			ttclid: params.get('ttclid'),
			fbclid: params.get('fbclid'),
			msclkid: params.get('msclkid'),
			awcid: params.get('awcid'),
			dclid: params.get('dclid'),
			clid: params.get('clid')
		};
	},
	_disable: function() {
		let elems = $('input:not(.disable-only), textarea:not(.disable-only), button:not(.disable-only)');

		elems.attr('disabled', 'disabled');

		return this;
	},
	_enable: function() {
		let elems = $('input:not(.disable-only), textarea:not(.disable-only), button:not(.disable-only)');

		elems.removeAttr('disabled');

		return this;
	},
	_resetErrors: function() {
		$('.error').html('');

		return this;
	},
	_setError: function(elem, error) {
		$(elem).closest('div').find('.error').html(error);
		dataLayer.push({'event': 'form_error', 'error': error});

		return this;
	},
	_resetError: function(elem) {
		$(elem).closest('div').find('.error').html('');

		return this;
	},
	_animate: function() {
		/*$('#icons > ul > li > img').each(function(index) {
			$(this).delay(600 * index).queue(function(next) {
				let self = this;

				$(this).addClass('animate');

				setTimeout(function() {
					$(self).removeClass('animate');
					next();
				}, 600);
			});
		});*/

		/*$('#video-wrapper ul li img').each(function(index) {
			$(this).delay(1000 * index).queue(function(next) {
				let self = this;

				$(this).addClass('animate');

				setTimeout(function() {
					$(self).removeClass('animate');
					next();
				}, 1000);
			});
		});*/
	},
	_addTradeBar: function() {
		$('.trade').show();
		document.addEventListener('DOMContentLoaded', function() {
			const numBars = 10;
			const numSpans = 30;
			const animationSpeed = 80;
			const colors = [
				'#ccecf8'
			];

			const trade = document.querySelector('.trade');

			for (let i = 0; i < numBars; i++) {
				const bar = document.createElement('div');
				bar.classList.add('trade-bar');

				for (let j = 0; j < numSpans; j++) {
					const span = document.createElement('span');
					span.style.backgroundColor = colors[i % colors.length];
					bar.appendChild(span);
				}

				trade.appendChild(bar);
			}

			const bars = document.querySelectorAll('.trade-bar');

			function getRandomInt(min, max) {
				return Math.floor(Math.random() * (max - min + 1)) + min;
			}

			function updateBars() {
				bars.forEach(bar => {
					const spans = bar.querySelectorAll('span');
					const visibleSpans = Array.from(spans).filter(span => span.style.opacity === '1').length;
					const newVisibleSpans = getRandomInt(Math.max(0, visibleSpans - 1), Math.min(spans.length, visibleSpans + 1));

					spans.forEach((span, index) => {
						if (index < newVisibleSpans) {
							span.style.opacity = '1';
							span.style.height = '0.2vw';
						} else {
							span.style.opacity = '0';
							span.style.height = '0.1vw';
						}
					});
				});
			}

			setInterval(updateBars, animationSpeed);
		});
	}
};

window.app.init();

/*window.onload = function() {
	window.micAccessTool = new MicAccessTool({
		forceLang: 'he-IL',
		link: 'https://www.xnes.co.il/xnes-accessibility/',
		contact: 'mailto:boaz.gazit@xnes.co.il'
	});
}*/

let tag = document.createElement('script');
tag.src = '//www.youtube.com/iframe_api';

let firstScriptTag = document.getElementsByTagName('script')[0];

firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

let player;

function onYouTubeIframeAPIReady() {
	player = new YT.Player('yt-player', {
		height: '1920',
		width: '1080',
		muted: true,
		loop: 1,
		playerVars: {rel: 0, controls:0, playsinline:1},
		videoId: ''
	});
}

function showVideo() {
	$('#video-player').fadeIn();
	player.loadVideoById('sMa09bBJx9Q', 0, 'large');
	player.unMute();
}

function stopVideo() {
	$('#video-player').fadeOut();
	player.stopVideo();
}