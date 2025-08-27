import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@components/UI/Button';
import { useLanguageDetection } from '@hooks/useLanguageDetection';

interface CreateCircleFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export const CreateCircleForm: React.FC<CreateCircleFormProps> = ({ onSubmit, onCancel }) => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguageDetection();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    minStakeAmount: '',
    maxMembers: '',
    culturalTheme: currentLanguage === 'ko' ? 'korean' : currentLanguage === 'ja' ? 'japanese' : 'korean',
    rules: [''],
    isPrivate: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleRuleChange = (index: number, value: string) => {
    const newRules = [...formData.rules];
    newRules[index] = value;
    setFormData(prev => ({ ...prev, rules: newRules }));
  };

  const addRule = () => {
    setFormData(prev => ({ ...prev, rules: [...prev.rules, ''] }));
  };

  const removeRule = (index: number) => {
    setFormData(prev => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const filteredRules = formData.rules.filter(rule => rule.trim() !== '');
    onSubmit({ ...formData, rules: filteredRules });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b dark:border-gray-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('circle.createNew', 'Create New Circle')}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {t('circle.createDescription', 'Start your own staking community')}
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[60vh]">
          {/* Circle Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('circle.name', 'Circle Name')}
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-kaia-primary focus:border-transparent dark:bg-gray-800 dark:text-white"
              placeholder={currentLanguage === 'ko' ? '서울 스테이킹 모임' : currentLanguage === 'ja' ? '東京ステーキングサークル' : 'Staking Circle Name'}
              required
            />
          </div>
          
          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('circle.description', 'Description')}
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-kaia-primary focus:border-transparent dark:bg-gray-800 dark:text-white resize-none"
              placeholder={t('circle.descriptionPlaceholder', 'Describe your circle and its goals...')}
              required
            />
          </div>
          
          {/* Min Stake and Max Members */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('staking.minStake', 'Min Stake (KAIA)')}
              </label>
              <input
                type="number"
                name="minStakeAmount"
                value={formData.minStakeAmount}
                onChange={handleInputChange}
                min="1"
                step="0.1"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-kaia-primary focus:border-transparent dark:bg-gray-800 dark:text-white"
                placeholder="100"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('circle.maxMembers', 'Max Members')}
              </label>
              <input
                type="number"
                name="maxMembers"
                value={formData.maxMembers}
                onChange={handleInputChange}
                min="2"
                max="100"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-kaia-primary focus:border-transparent dark:bg-gray-800 dark:text-white"
                placeholder="10"
                required
              />
            </div>
          </div>
          
          {/* Cultural Theme */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('circle.theme', 'Cultural Theme')}
            </label>
            <select
              name="culturalTheme"
              value={formData.culturalTheme}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-kaia-primary focus:border-transparent dark:bg-gray-800 dark:text-white"
            >
              <option value="korean">🇰🇷 Korean</option>
              <option value="japanese">🇯🇵 Japanese</option>
            </select>
          </div>
          
          {/* Rules */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('circle.rules', 'Circle Rules')}
            </label>
            {formData.rules.map((rule, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={rule}
                  onChange={(e) => handleRuleChange(index, e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-kaia-primary focus:border-transparent dark:bg-gray-800 dark:text-white"
                  placeholder={t('circle.rulePlaceholder', 'Add a rule...')}
                />
                {formData.rules.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRule(index)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addRule}
              className="text-sm text-kaia-primary hover:text-kaia-secondary font-medium"
            >
              + {t('circle.addRule', 'Add Rule')}
            </button>
          </div>
          
          {/* Private Circle Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">
                {t('circle.private', 'Private Circle')}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('circle.privateDescription', 'Only invited members can join')}
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="isPrivate"
                checked={formData.isPrivate}
                onChange={handleInputChange}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-kaia-primary/20 dark:peer-focus:ring-kaia-primary/40 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-kaia-primary"></div>
            </label>
          </div>
        </form>
        
        <div className="p-6 border-t dark:border-gray-800 flex gap-3">
          <Button
            onClick={onCancel}
            variant="secondary"
            className="flex-1"
          >
            {t('common.cancel', 'Cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            variant={formData.culturalTheme === 'korean' ? 'korean' : 'japanese'}
            className="flex-1"
          >
            {t('circle.create', 'Create Circle')}
          </Button>
        </div>
      </div>
    </div>
  );
};