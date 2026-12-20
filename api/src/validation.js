export function validText(value, min, max) {
  return typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;
}

export function validContact(body) {
  const { fullName, email, subject, message } = body || {};
  return validText(fullName, 2, 100)
    && !/[\u0000-\u001f\u007f]/.test(fullName)
    && validText(email, 3, 254)
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    && validText(subject, 3, 150)
    && !/[\u0000-\u001f\u007f]/.test(subject)
    && validText(message, 10, 2000);
}

export function validProject(body) {
  const validList = (value) => value === undefined
    || (Array.isArray(value) && value.length <= 50 && value.every((item) => validText(item, 1, 100)));
  const validOptionalText = (value, max) => value === undefined || value === '' || validText(value, 1, max);
  const validUrl = (value) => value === undefined || value === ''
    || (typeof value === 'string' && value.length <= 500 && /^(https?:\/\/|\/(?!\/))/.test(value));
  return body && validText(body.title, 1, 150)
    && validText(body.status, 1, 200)
    && validText(body.summary, 1, 500)
    && validOptionalText(body.overview, 3000)
    && validOptionalText(body.problemStatement, 3000)
    && validOptionalText(body.solution, 3000)
    && validOptionalText(body.architecture, 3000)
    && validOptionalText(body.techDecisions, 3000)
    && validOptionalText(body.challenges, 3000)
    && validUrl(body.imageUrl)
    && validUrl(body.githubUrl)
    && validUrl(body.liveDemoUrl)
    && validList(body.features)
    && validList(body.technologies)
    && (body.visible === undefined || typeof body.visible === 'boolean');
}
