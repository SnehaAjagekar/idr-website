const header = document.querySelector('.site-header');
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-links a, .nav-menu .button');
const sectionLinks = Array.from(document.querySelectorAll('.nav-links a'));
const sections = Array.from(document.querySelectorAll('main section[id]'));
const revealElements = document.querySelectorAll('.reveal');
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const canvas = document.querySelector('.hero-canvas');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const closeMenu = () => {
	navMenu.classList.remove('is-open');
	navToggle.setAttribute('aria-expanded', 'false');
	navToggle.setAttribute('aria-label', 'Open navigation menu');
};

const updateHeaderState = () => {
	header.classList.toggle('is-scrolled', window.scrollY > 18);
};

const updateActiveNavLink = () => {
	if (!sections.length) {
		return;
	}

	const offset = (header?.offsetHeight || 0) + 120;
	let activeSectionId = sections[0].id;

	sections.forEach((section) => {
		if (section.offsetTop <= window.scrollY + offset) {
			activeSectionId = section.id;
		}
	});

	sectionLinks.forEach((link) => {
		const isActive = link.getAttribute('href') === `#${activeSectionId}`;
		link.classList.toggle('active', isActive);

		if (isActive) {
			link.setAttribute('aria-current', 'location');
		} else {
			link.removeAttribute('aria-current');
		}
	});
};

navToggle.addEventListener('click', () => {
	const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
	navMenu.classList.toggle('is-open', !isExpanded);
	navToggle.setAttribute('aria-expanded', String(!isExpanded));
	navToggle.setAttribute('aria-label', !isExpanded ? 'Close navigation menu' : 'Open navigation menu');
});

navLinks.forEach((link) => {
	link.addEventListener('click', () => {
		if (window.innerWidth <= 768) {
			closeMenu();
		}
	});
});

window.addEventListener('resize', () => {
	if (window.innerWidth > 768) {
		closeMenu();
	}

	updateActiveNavLink();
});

window.addEventListener('scroll', updateHeaderState, { passive: true });
window.addEventListener('scroll', updateActiveNavLink, { passive: true });
updateHeaderState();
updateActiveNavLink();

if (prefersReducedMotion) {
	revealElements.forEach((element) => element.classList.add('is-visible'));
} else {
	const revealObserver = new IntersectionObserver(
		(entries, observer) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-visible');
					observer.unobserve(entry.target);
				}
			});
		},
		{
			threshold: 0.16,
			rootMargin: '0px 0px -48px 0px'
		}
	);

	revealElements.forEach((element) => revealObserver.observe(element));
}

form.addEventListener('submit', (event) => {
	event.preventDefault();
	form.reset();
	formStatus.textContent = "Thanks! We'll be in touch.";
	window.setTimeout(() => {
		formStatus.textContent = '';
	}, 5000);
});

if (canvas && !prefersReducedMotion) {
	const context = canvas.getContext('2d');
	let width = 0;
	let height = 0;
	let particles = [];
	let animationFrameId = 0;

	const createParticles = () => {
		const particleCount = Math.max(28, Math.min(68, Math.floor((width * height) / 22000)));
		particles = Array.from({ length: particleCount }, () => ({
			x: Math.random() * width,
			y: Math.random() * height,
			vx: (Math.random() - 0.5) * 0.28,
			vy: (Math.random() - 0.5) * 0.28,
			radius: Math.random() * 1.7 + 0.7
		}));
	};

	const resizeCanvas = () => {
		const ratio = window.devicePixelRatio || 1;
		width = canvas.clientWidth;
		height = canvas.clientHeight;
		canvas.width = Math.floor(width * ratio);
		canvas.height = Math.floor(height * ratio);
		context.setTransform(ratio, 0, 0, ratio, 0, 0);
		createParticles();
	};

	const draw = () => {
		context.clearRect(0, 0, width, height);

		for (let index = 0; index < particles.length; index += 1) {
			const particle = particles[index];

			particle.x += particle.vx;
			particle.y += particle.vy;

			if (particle.x < 0 || particle.x > width) {
				particle.vx *= -1;
			}

			if (particle.y < 0 || particle.y > height) {
				particle.vy *= -1;
			}

			context.beginPath();
			context.fillStyle = 'rgba(232, 107, 26, 0.65)';
			context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
			context.fill();

			for (let nestedIndex = index + 1; nestedIndex < particles.length; nestedIndex += 1) {
				const other = particles[nestedIndex];
				const deltaX = particle.x - other.x;
				const deltaY = particle.y - other.y;
				const distance = Math.hypot(deltaX, deltaY);

				if (distance < 120) {
					context.beginPath();
					context.strokeStyle = `rgba(232, 107, 26, ${0.18 - distance / 900})`;
					context.lineWidth = 1;
					context.moveTo(particle.x, particle.y);
					context.lineTo(other.x, other.y);
					context.stroke();
				}
			}
		}

		animationFrameId = window.requestAnimationFrame(draw);
	};

	resizeCanvas();
	draw();
	window.addEventListener('resize', resizeCanvas);
	window.addEventListener('beforeunload', () => window.cancelAnimationFrame(animationFrameId));
} else if (canvas) {
	canvas.style.display = 'none';
}