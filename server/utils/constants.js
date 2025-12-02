export const TERMINAL_VALUES = [
    "Активне діяльне життя",
    "Життєва мудрість",
    "Здоров’я",
    "Цікава робота",
    "Краса природи і мистецтва",
    "Любов (духовна і фізична близькість)",
    "Матеріально забезпечене життя",
    "Наявність хороших і вірних друзів",
    "Громадське визнання",
    "Пізнання (можливість розширення освіти, кругозору)",
    "Продуктивне життя (максимально повне використання своїх можливостей)",
    "Розвиток (робота над собою)",
    "Свобода (самостійність, незалежність)",
    "Щасливе сімейне життя",
    "Щастя інших (добробут, розвиток і щастя інших людей)",
    "Творчість (можливість творчої діяльності)",
    "Впевненість у собі",
    "Розваги (приємне проведення часу)"
];

export const INSTRUMENTAL_VALUES = [
    "Акуратність",
    "Вихованість",
    "Відповідальність",
    "Ввічливість",
    "Воля (самоконтроль)",
    "Високі запити (високі стандарти)",
    "Готовність допомогти іншим",
    "Життєрадісність",
    "Чесність",
    "Дисциплінованість",
    "Освіченість",
    "Незалежність",
    "Раціоналізм",
    "Сміливість у відстоюванні поглядів",
    "Толерантність",
    "Твердість волі",
    "Широта поглядів",
    "Чуйність"
];

export const STRESS_SCALE_QUESTIONS = [
    'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9', 'Q10'
];

export const VITALITY_SCALE_QUESTIONS = [
    'Q11', 'Q12', 'Q13', 'Q14', 'Q15', 'Q16', 'Q17', 'Q18', 'Q19', 'Q20'
];

export const STRESS_SCALE_ALLOWED_SCORES = [0, 1, 2, 3, 4];

export const VITALITY_SCALE_ALLOWED_SCORES = [0, 1, 2, 3, 4];


//ANKETA FIELDS

export const GENDERS = [
    { value: 'male', label: 'Чоловіча' },
    { value: 'female', label: 'Жіноча' },
    { value: 'other', label: 'Інша/Не хочу вказувати' },
];

// Подія впливу (Питання 3)
export const INFLUENCE_EVENTS_OPTIONS = [
    { value: 'war', label: 'Повномасштабна військова агресія' },
    { value: 'economic_crisis', label: 'Економічна нестабільність / Криза' },
    { value: 'migration', label: 'Міграційні процеси (власні або близьких)' },
    { value: 'career_change', label: 'Зміни в освіті/професійній сфері' },
    { value: 'other_events', label: 'Інші' },
];

// Шкала перегляду цінностей (Питання 4)
export const REVIEW_SCALE_OPTIONS = [
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
    { value: '5', label: '5' },
];

// Головна навичка (Питання 5)
export const MAIN_SKILL_OPTIONS = [
    { value: 'time_management', label: 'Тайм-менеджмент та самоорганізація' },
    { value: 'quick_learning', label: 'Здатність швидко навчатися новому / перекваліфікація' },
    { value: 'financial_management', label: 'Управління фінансами та економією' },
    { value: 'first_aid', label: 'Надання першої допомоги та базова безпека' },
    { value: 'communication', label: 'Навички спілкування та пошук підтримки' },
];

// Шкала звуження кола спілкування (Питання 6)
export const COMMUNICATION_SCALE_OPTIONS = [
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
    { value: '5', label: '5' },
];

// Відмова від планів (Питання 7)
export const PLAN_CHANGE_OPTIONS = [
    { value: 'yes', label: 'Так, це сталося' },
    { value: 'partially', label: 'Частково, плани відкладено' },
    { value: 'no', label: 'Ні, мої плани залишилися незмінними' },
];

// Стратегія адаптації (Питання 8)
export const STRATEGY_OPTIONS = [
    { value: 'active_planning', label: 'Активні дії та планування (пошук нової роботи, навчання, волонтерство)' },
    { value: 'current_focus', label: 'Сфокусованість на поточному моменті (медитація, хобі, відмова від новин)' },
    { value: 'social_support', label: 'Пошук соціальної підтримки (спілкування з близькими, звернення до фахівців)' },
    { value: 'rethinking', label: 'Переосмислення ситуації (пошук сенсу в труднощах, релігія/філософія)' },
    { value: 'avoidance', label: 'Уникнення та відволікання' },
];

// Головний ресурс підтримки (Питання 9)
export const SUPPORT_RESOURCE_OPTIONS = [
    { value: 'family', label: 'Сім\'я та близькі родичі' },
    { value: 'friends', label: 'Друзі та соціальне оточення' },
    { value: 'career', label: 'Робота / Навчання / Професійний розвиток' },
    { value: 'inner_principles', label: 'Внутрішня віра / Моральні принципи' },
    { value: 'specialist', label: 'Допомога фахівців (психолог)' },
    { value: 'other_resource', label: 'Інше' },
];

// Шкала відчуття контролю (Питання 10)
export const CONTROL_SCALE_OPTIONS = [
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
    { value: '5', label: '5' },
];

