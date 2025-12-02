import Joi from 'joi';
import {
    GENDERS,
    INFLUENCE_EVENTS_OPTIONS,
    REVIEW_SCALE_OPTIONS,
    MAIN_SKILL_OPTIONS,
    COMMUNICATION_SCALE_OPTIONS,
    PLAN_CHANGE_OPTIONS,
    STRATEGY_OPTIONS,
    SUPPORT_RESOURCE_OPTIONS,
    CONTROL_SCALE_OPTIONS
} from './constants.js'

// VALIDATION
const baseString = Joi.string().trim().required().messages({
    'string.empty': 'Поле обов\'язкове.',
});

const baseNumber = Joi.number().integer().required().messages({
    'number.base': 'Має бути числом.',
    'any.required': 'Поле обов\'язкове.'
});

const baseRadio = Joi.string().required().messages({
    'string.empty': 'Будь ласка, виберіть одну з опцій.',
    'any.required': 'Поле обов\'язкове.',
});

const CHECKBOX_MESSAGES = {
    'array.base': 'Вибір має бути масивом значень.',
    'array.includesRequiredKnowns': 'Будь ласка, виберіть одну або більше опцій.',
    'any.only': 'Одне з обраних значень не є коректним.',
    'array.min': 'Виберіть щонайменше {#limit} пункт(ів).',
    'array.max': 'Виберіть не більше {#limit} пункт(ів).',
    'any.required': 'Будь ласка, оберіть потрібні опції.',
};

const createDynamicCheckboxSchema = (options, min, max) => {
    let schema = Joi.array()
        .items(Joi.string().valid(...options))
        .messages(CHECKBOX_MESSAGES)
        .required();

    if (min !== undefined && min > 0) {
        schema = schema.min(min);
    }
    if (max !== undefined) {
        schema = schema.max(max);
    }

    return schema;
};

export const ANKETA_FIELDS_CONFIG = {

    // 1. Вік
    age: {
        schema: baseNumber.min(1).max(120).messages({
            'number.min': 'Вік має бути не менше {{#limit}} року.',
            'number.max': 'Вік має бути не більше {{#limit}} років.',
        }),
        minMessage: 'Введіть коректний вік (від 1 до 120 років).',
        initialValue: '',
    },
    // 2. Стать
    gender: {
        schema: baseRadio.valid(...GENDERS.map(g => g.value)).messages({
            'any.only': 'Виберіть вашу стать.',
        }),
        initialValue: '',
    },
    // 3. Події впливу (Чекбокс)
    influence_events: {
        minSelection: 1,
        maxSelection: 2,
        schema: createDynamicCheckboxSchema([...INFLUENCE_EVENTS_OPTIONS.map(o => o.value)], 1, 2).required().messages({
            'any.required': 'Оберіть найбільш значущі події.'
        }),
        initialValue: [],
    },
    // 4. Шкала перегляду цінностей (Радіо 1-5)
    value_review_scale: {
        schema: baseRadio.valid(...REVIEW_SCALE_OPTIONS.map(o => o.value)),
        customMessages: {
            'any.only': 'Оцініть ступінь перегляду цінностей (від 1 до 5).',
        },
        initialValue: null,
    },
    // 5. Головна навичка (Радіо)
    main_skill: {
        schema: baseRadio.valid(...MAIN_SKILL_OPTIONS.map(o => o.value)),
        customMessages: {
            'any.only': 'Оберіть одну основну навичку.',
        },
        initialValue: '',
    },
    // 6. Шкала звуження спілкування (Радіо 1-5)
    communication_scale: {
        schema: baseRadio.valid(...COMMUNICATION_SCALE_OPTIONS.map(o => o.value)),
        customMessages: {
            'any.only': 'Оцініть рівень згоди з твердженням (від 1 до 5).',
        },
        initialValue: null,
    },
    // 7. Відмова від планів (Радіо)
    plan_change: {
        schema: baseRadio.valid(...PLAN_CHANGE_OPTIONS.map(o => o.value)),
        customMessages: {
            'any.only': 'Оберіть варіант щодо зміни довгострокових планів.',
        },
        initialValue: '',
    },
    // 8. Стратегія адаптації (Радіо)
    strategy: {
        schema: baseRadio.valid(...STRATEGY_OPTIONS.map(o => o.value)),
        customMessages: {
            'any.only': 'Оберіть одну основну стратегію.',
        },
        initialValue: '',
    },
    // 9. Головний ресурс підтримки (Радіо)
    support_resource: {
        schema: baseRadio.valid(...SUPPORT_RESOURCE_OPTIONS.map(o => o.value)),
        customMessages: {
            'any.only': 'Оберіть свій головний ресурс підтримки.',
        },
        initialValue: '',
    },
    // 10. Шкала відчуття контролю (Радіо 1-5)
    control_scale: {
        schema: baseRadio.valid(...CONTROL_SCALE_OPTIONS.map(o => o.value)),
        customMessages: {
            'any.only': 'Оцініть рівень згоди з твердженням (від 1 до 5).',
        },
        initialValue: null,
    },
};

// STATISTICS

export const AGGREGATE_FIELDS_CONFIG = [
    { key: 'age', label: 'Вік', default: 'Не вказано', case: 'string' },
    { key: 'gender', label: 'Стать', default: 'Не вказано', case: 'lower' },

    { key: 'influence_events', label: 'Події впливу', default: [], case: 'array' },
    { key: 'value_review_scale', label: 'Перегляд цінностей', default: 'Не оцінено', case: 'string' },
    { key: 'main_skill', label: 'Головна навичка', default: 'Не оцінено', case: 'string' },
    { key: 'communication_scale', label: 'Звуження спілкування', default: 'Не оцінено', case: 'string' },
    { key: 'plan_change', label: 'Відмова від планів', default: 'Не оцінено', case: 'string' },
    { key: 'strategy', label: 'Стратегія адаптації', default: 'Не оцінено', case: 'string' },
    { key: 'support_resource', label: 'Ресурс підтримки', default: 'Не оцінено', case: 'string' },
    { key: 'control_scale', label: 'Відчуття контролю', default: 'Не оцінено', case: 'string' },
];