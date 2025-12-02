/**
 * Конфігурація та логіка PSS-10 (Шкала Сприйнятого Стресу)
 */

// Масив ключів питань PSS-10 (1-based, від Q1 до Q10)
const PSS_QUESTIONS = Array.from({ length: 10 }, (_, i) => `Q${i + 1}`);

// Пункти, які вимагають зворотного кодування
// Зворотні пункти (бали перекодовуються): 4, 5, 7, 8.
const PSS_REVERSED_SCORES = ['Q4', 'Q5', 'Q7', 'Q8'];

// Рівні стресу PSS-10 (стандартні межі)
const PSS_LEVELS = {
    LOW: { max: 13, label: "Низький рівень стресу (0-13)" },
    MODERATE: { max: 26, label: "Середній рівень стресу (14-26)" },
    HIGH: { max: 40, label: "Високий рівень стресу (27-40)" }
};

/**
 * Конфігурація та логіка Шкали Життєвої Сили/Енергії (Vitality Scale, VS-10)
 */
// Масив ключів питань VS-10 (1-based, від Q11 до Q20)
const VS_QUESTIONS = Array.from({ length: 10 }, (_, i) => `Q${i + 11}`);

// Припущення: немає зворотних пунктів. Якщо є, додати, наприклад:
// const VS_REVERSED_SCORES = ['Q15', 'Q17'];
const VS_REVERSED_SCORES = [];

// Рівні життєвої сили (приклади меж)
const VS_LEVELS = {
    LOW: { max: 15, label: "Низький рівень життєвої сили (0-15)" },
    MODERATE: { max: 30, label: "Середній рівень життєвої сили (16-30)" },
    HIGH: { max: 40, label: "Високий рівень життєвої сили (31-40)" }
};


// Функція для перекодування балів 0-4
const reverseScore = (score) => {
    return 4 - score;
};

/**
 * Функція для агрегації зібраних даних тестування.
 * @param {Array<Object>} results Масив результатів тестування (сирі дані).
 * @param {Array<string>} STRESS_SCALE_QUESTIONS Масив ключів питань PSS-10 (наприклад, ['Q1', 'Q2', ...]).
 * @param {Array<string>} VITALITY_SCALE_QUESTIONS Масив ключів питань PSS-10 (наприклад, ['Q11', 'Q12', ...]).
 * @param {Array<Object>} AGGREGATE_FIELDS_CONFIG Конфігурація полів анкети для агрегації частот.
 * @returns {Object} Агреговані статистичні дані.
 */
export function aggregateData(results, STRESS_SCALE_QUESTIONS, VITALITY_SCALE_QUESTIONS, AGGREGATE_FIELDS_CONFIG) {
    const total_users = results.length;
    if (total_users === 0) {
        return {
            demographics: { total_users: 0 },
            rokich_terminal: [],
            rokich_instrumental: [],
            stress_scale_distributions: {},
            stress_score_frequency: {},
            stress_level_distribution: {},
            vitality_scale_distributions: {}, // Додано
            vitality_score_frequency: {},      // Додано
            vitality_level_distribution: {},   // Додано
        };
    }

    // --- 1. Універсальна Агрегація Частот (Демографія/Прості Поля) ---
    const general_distributions = {};

    AGGREGATE_FIELDS_CONFIG.forEach(field => {
        general_distributions[field.key] = {};
    });

    results.forEach(r => {
        AGGREGATE_FIELDS_CONFIG.forEach(field => {
            const fieldKey = field.key;
            let value = r[fieldKey] || field.default;
            const dist = general_distributions[fieldKey];

            if (field.case === 'array' && Array.isArray(value)) {
                value.forEach(item => {
                    const itemValue = String(item).trim().toLowerCase();
                    dist[itemValue] = (dist[itemValue] || 0) + 1;
                });
                return;
            }

            if (field.case === 'lower' && typeof value === 'string') {
                value = value.toLowerCase();
            } else if (field.case === 'string') {
                value = String(value);
            }


            dist[value] = (dist[value] || 0) + 1;
        });
    });


    // --- 2. Рокіч (Середні Ранги) ---
    const rokichTerminalRanks = {};
    const rokichInstrumentalRanks = {};

    results.forEach(r => {
        // Парсинг термінальних цінностей
        if (r.TerminalRanks) {
            r.TerminalRanks.split('; ').forEach(item => {
                const match = item.match(/^(\d+)\.\s*(.*)$/);
                if (match) {
                    const rank = parseInt(match[1], 10);
                    const name = match[2].trim();
                    if (!rokichTerminalRanks[name]) rokichTerminalRanks[name] = [];
                    rokichTerminalRanks[name].push(rank);
                }
            });
        }

        // Парсинг інструментальних цінностей
        if (r.InstrumentalRanks) {
            r.InstrumentalRanks.split('; ').forEach(item => {
                const match = item.match(/^(\d+)\.\s*(.*)$/);
                if (match) {
                    const rank = parseInt(match[1], 10);
                    const name = match[2].trim();
                    if (!rokichInstrumentalRanks[name]) rokichInstrumentalRanks[name] = [];
                    rokichInstrumentalRanks[name].push(rank);
                }
            });
        }
    });

    const calculateAvgRank = (rankData) => {
        return Object.entries(rankData).map(([name, ranks]) => {
            const sum = ranks.reduce((a, b) => a + b, 0);
            const average_rank = sum / ranks.length;
            return { name, average_rank };
        });
    };

    const rokich_terminal = calculateAvgRank(rokichTerminalRanks);
    const rokich_instrumental = calculateAvgRank(rokichInstrumentalRanks);


    // --- 3. PSS-10 (Розподіл Частот По Питаннях) та VS-10 (Розподіл Частот По Питаннях) ---
    const stress_scale_distributions = {};
    const vitality_scale_distributions = {};

    // Ініціалізація усіх питань (бали від 0 до 4)
    STRESS_SCALE_QUESTIONS.forEach(qKey => {
        stress_scale_distributions[qKey] = { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0 };
    });
    VITALITY_SCALE_QUESTIONS.forEach(qKey => {
        vitality_scale_distributions[qKey] = { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0 };
    });


    // --- 4. Обчислення Загальних Балів, Частот Балів та Рівнів ---

    let total_stress_score_sum = 0;
    const stress_score_frequency = {};
    const stress_level_distribution = {
        [PSS_LEVELS.LOW.label]: 0,
        [PSS_LEVELS.MODERATE.label]: 0,
        [PSS_LEVELS.HIGH.label]: 0,
    };

    let total_vitality_score_sum = 0;
    const vitality_score_frequency = {};
    const vitality_level_distribution = {
        [VS_LEVELS.LOW.label]: 0,
        [VS_LEVELS.MODERATE.label]: 0,
        [VS_LEVELS.HIGH.label]: 0,
    };


    results.forEach(r => {
        let user_stress_score = 0;
        let user_vitality_score = 0;

        // --- Обробка PSS-10 ---
        PSS_QUESTIONS.forEach(qKey => {
            let score = parseInt(r[qKey], 10);

            if (!isNaN(score) && score >= 0 && score <= 4) {
                // Облік частот для питання
                const scoreKey = String(score);
                stress_scale_distributions[qKey][scoreKey] += 1;

                // ✅ ЗАСТОСУВАННЯ ПЕРЕКОДУВАННЯ PSS-10
                if (PSS_REVERSED_SCORES.includes(qKey)) {
                    score = reverseScore(score);
                }
                user_stress_score += score;
            }
        });

        total_stress_score_sum += user_stress_score;
        const stressScoreKey = String(user_stress_score);
        stress_score_frequency[stressScoreKey] = (stress_score_frequency[stressScoreKey] || 0) + 1;

        if (user_stress_score <= PSS_LEVELS.LOW.max) {
            stress_level_distribution[PSS_LEVELS.LOW.label] += 1;
        } else if (user_stress_score <= PSS_LEVELS.MODERATE.max) {
            stress_level_distribution[PSS_LEVELS.MODERATE.label] += 1;
        } else {
            stress_level_distribution[PSS_LEVELS.HIGH.label] += 1;
        }


        // --- Обробка VS-10 ---
        VS_QUESTIONS.forEach(qKey => {
            let score = parseInt(r[qKey], 10);

            if (!isNaN(score) && score >= 0 && score <= 4) {
                // Облік частот для питання
                const scoreKey = String(score);
                vitality_scale_distributions[qKey][scoreKey] += 1;

                // ✅ ЗАСТОСУВАННЯ ПЕРЕКОДУВАННЯ VS-10 (якщо є)
                if (VS_REVERSED_SCORES.includes(qKey)) {
                    score = reverseScore(score);
                }
                user_vitality_score += score;
            }
        });

        total_vitality_score_sum += user_vitality_score;
        const vitalityScoreKey = String(user_vitality_score);
        vitality_score_frequency[vitalityScoreKey] = (vitality_score_frequency[vitalityScoreKey] || 0) + 1;

        if (user_vitality_score <= VS_LEVELS.LOW.max) {
            vitality_level_distribution[VS_LEVELS.LOW.label] += 1;
        } else if (user_vitality_score <= VS_LEVELS.MODERATE.max) {
            vitality_level_distribution[VS_LEVELS.MODERATE.label] += 1;
        } else {
            vitality_level_distribution[VS_LEVELS.HIGH.label] += 1;
        }
    });

    const average_stress_score = total_users > 0 ? (total_stress_score_sum / total_users).toFixed(2) : 0;
    const average_vitality_score = total_users > 0 ? (total_vitality_score_sum / total_users).toFixed(2) : 0;


    // --- 5. Зведена Статистика ---
    return {
        demographics: {
            total_users,
            ...general_distributions
        },
        rokich_terminal,
        rokich_instrumental,
        stress_scale_distributions,
        stress_score_frequency,
        stress_level_distribution,
        average_stress_score,
        vitality_scale_distributions,  // Розподіл по кожному питанню VS-10
        vitality_score_frequency,      // Розподіл по кожному фінальному балу VS-10 (0-40)
        vitality_level_distribution,   // Розподіл за рівнями VS-10 (Низький/Середній/Високий)
        average_vitality_score,
    };
}