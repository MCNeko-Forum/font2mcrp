import { t, onLanguageChange } from '../i18n/i18n.js';

export function initDescFormatDefaults() {
  const desc = document.getElementById('packDesc');
  const fmt = document.getElementById('desc_format');
  const apply = () => {
    if (desc && !desc.value) desc.value = t('defaultDesc');
    if (fmt && !fmt.value) fmt.value = t('descFormat');
  };
  apply();
  onLanguageChange(apply);
}
