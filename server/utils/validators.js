import Joi from 'joi';
import {
    TERMINAL_VALUES,
    INSTRUMENTAL_VALUES,
    STRESS_SCALE_QUESTIONS,
    VITALITY_SCALE_QUESTIONS
} from './constants.js';

import {ANKETA_FIELDS_CONFIG} from './configs.js';

const validateSchema = (schema, data) => {

    const { error } = schema.validate(data, { abortEarly: false, allowUnknown: true });

    if (!error) return {};

    const formattedErrors = error.details.reduce((acc, detail) => {
        let field;
        if (detail.path.length > 1 && typeof detail.path[1] === 'number') {
            field = detail.path[0];
        } else {
            field = detail.path.join('_') || 'general';
        }

        if (!acc[field]) acc[field] = [];

        const message = detail.message.replace(/['"]/g, '').replace(' value', '');

        if (!acc[field].includes(message)) {
            acc[field].push(message);
        }
        return acc;
    }, {});

    return formattedErrors;
};

const generateAnketaSchema = () => {
    const schemaFields = Object.entries(ANKETA_FIELDS_CONFIG).reduce((acc, [key, config]) => {
        let schema = config.schema;

        if (config.minMessage) {
            const ruleKey = schema.type === 'string' ? 'string.min' : 'number.min';
            schema = schema.messages({ [ruleKey]: config.minMessage });
        }

        if (config.customMessages) {
            schema = schema.messages(config.customMessages);
        }

        acc[key] = schema;
        return acc;
    }, {});

    return Joi.object(schemaFields);
};


const anketaSchema = generateAnketaSchema();

const rokichSchema = Joi.object({
    terminal: Joi.array()
        .items(Joi.string().valid(...TERMINAL_VALUES))
        .length(TERMINAL_VALUES.length)
        .unique()
        .required()
        .messages({
            'array.length': `Термінальні цінності: необхідно розставити ${TERMINAL_VALUES.length} пунктів.`,
            'array.unique': 'У списку термінальних цінностей є повтори.',
            'any.only': 'Одне з обраних значень термінальних цінностей не є коректним.'
        }),
    instrumental: Joi.array()
        .items(Joi.string().valid(...INSTRUMENTAL_VALUES))
        .length(INSTRUMENTAL_VALUES.length)
        .unique()
        .required()
        .messages({
            'array.length': `Інструментальні цінності: необхідно розставити ${INSTRUMENTAL_VALUES.length} пунктів.`,
            'array.unique': 'У списку інструментальних цінностей є повтори.',
            'any.only': 'Одне з обраних значень інструментальних цінностей не є коректним.'
        }),
});

const stressScaleAnswer = Joi.number().integer().valid(0, 1, 2, 3, 4).required().messages({
    'number.base': 'Відповідь має бути числом (0-4).',
    'any.only': 'Відповідь має бути в діапазоні від 0 до 4.'
});

const stressScaleSchema = Joi.object(
    STRESS_SCALE_QUESTIONS.reduce((acc, qKey) => {
        acc[qKey] = stressScaleAnswer.messages({'any.required': `Відповідь на питання ${qKey.replace('Q', '')} обов'язкова.`});
        return acc;
    }, {})
);

const vitalityScaleAnswer = Joi.number().integer().valid(0, 1, 2, 3, 4).required().messages({
    'number.base': 'Відповідь має бути числом (0-4).',
    'any.only': 'Відповідь має бути в діапазоні від 0 до 4.'
});

const vitalityScaleSchema = Joi.object(
    VITALITY_SCALE_QUESTIONS.reduce((acc, qKey) => {
        acc[qKey] = vitalityScaleAnswer.messages({'any.required': `Відповідь на питання ${qKey.replace('Q', '')} обов'язкова.`});
        return acc;
    }, {})
);


export const validateAnketa = (body) => validateSchema(anketaSchema, body);

export const validateRokich = (body) => validateSchema(rokichSchema, body);

export const validateStressScale = (body) => validateSchema(stressScaleSchema, body);

export const validateBody = (body) =>
    validateSchema(anketaSchema.concat(rokichSchema).concat(stressScaleSchema).concat(vitalityScaleSchema), body);