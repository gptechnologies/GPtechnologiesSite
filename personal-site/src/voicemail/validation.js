export function validate({ business, email, topic }) {
  /** @type {Record<string,string>} */
  const errors = {};
  if (
    typeof business !== 'string' ||
    !business.trim() ||
    business.trim().length > 100 ||
    /[\x00-\x1f\x7f]/.test(business)
  )
    errors.business = 'Enter a business name of up to 100 characters.';
  if (
    typeof email !== 'string' ||
    email.length > 254 ||
    /[\r\n]/.test(email) ||
    !/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i.test(
      email.trim(),
    ) ||
    /(^\.|\.\.|\.@)/.test(email.trim())
  )
    errors.email = 'Enter a valid email address.';
  if (typeof topic !== 'string' || topic.length > 500) errors.topic = 'Use up to 500 characters.';
  return errors;
}
