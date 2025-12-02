import React from 'react';
import { TextInput } from './TextInput';
import { RadioGroup } from './RadioGroup';
import { CheckboxGroup } from './CheckboxGroup.jsx';
import { GENDERS,
    INFLUENCE_EVENTS_OPTIONS,
    REVIEW_SCALE_OPTIONS,
    MAIN_SKILL_OPTIONS,
    COMMUNICATION_SCALE_OPTIONS,
    PLAN_CHANGE_OPTIONS,
    STRATEGY_OPTIONS,
    SUPPORT_RESOURCE_OPTIONS,
    CONTROL_SCALE_OPTIONS } from '../utils/values.js';

export default function AnketaForm({
   data,
   setAnketaField,
   submitted,
   getErrors,
   setRef,
   mainSectionRefs
}) {

    const handleFieldChange = (field) => (e) => {
        setAnketaField(field, e.target.value);
    };

    const handleCheckboxGroupChange = (fieldKey) => (newValues) => {
        setAnketaField(fieldKey, newValues);
    };

    return (
        <div ref={mainSectionRefs.form}>
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
                Крок 1: Анкета «Цінності та соціальні зміни»
            </h2>

            {/* 1. Age (Вік) */}
            <TextInput
                label="Ваш вік (повних років)" id="age-input" type="number"
                value={data.age} onChange={handleFieldChange('age')}
                placeholder="Введіть ваш вік"
                submitted={submitted}
                inputRef={setRef('age')}
                errors={getErrors('age')}
            />

            {/* 2. Gender (Стать) */}
            <RadioGroup
                label="Ваша стать"
                field="gender"
                options={GENDERS}
                value={data.gender}
                onChange={handleFieldChange('gender')}
                submitted={submitted}
                inputRef={setRef('gender')}
                errors={getErrors('gender')}
            />

             {/*3. Influence Events (Події впливу) - Чекбокс */}
            <CheckboxGroup
                label="3. Які суспільні події (починаючи з 2022 року) мали найбільший вплив на Ваші життєві пріоритети та плани? (Оберіть до двох найбільш значущих)"
                options={INFLUENCE_EVENTS_OPTIONS}
                selectedValues={data.influence_events || []}
                onChange={handleCheckboxGroupChange('influence_events')}
                submitted={submitted}
                inputRef={setRef('influence_events')}
                errors={getErrors('influence_events')}
            />

            {/* 4. Value Review Scale (Шкала перегляду цінностей) - Радіо 1-5 */}
            <RadioGroup
                label="4. Оцініть, наскільки ці суспільні зміни спричинили перегляд Ваших життєвих цінностей? (Де 1 – зовсім не переглядав, 5 – кардинально переглянув)"
                field="value_review_scale"
                options={REVIEW_SCALE_OPTIONS}
                value={data.value_review_scale}
                onChange={handleFieldChange('value_review_scale')}
                submitted={submitted}
                inputRef={setRef('value_review_scale')}
                errors={getErrors('value_review_scale')}
            />

            {/* 5. Main Skill (Головна навичка) - Радіо */}
            <RadioGroup
                label="5. Яку головну навичку Ви вимушено опанували або значно розвинули за останній рік через суспільні зміни? (Оберіть одну)"
                field="main_skill"
                options={MAIN_SKILL_OPTIONS}
                value={data.main_skill}
                onChange={handleFieldChange('main_skill')}
                submitted={submitted}
                inputRef={setRef('main_skill')}
                errors={getErrors('main_skill')}
            />

            {/* 6. Communication Scale (Шкала звуження спілкування) - Радіо 1-5 */}
            <RadioGroup
                label="6. Наскільки Ви погоджуєтеся з твердженням: «Складні суспільні зміни суттєво звузили моє коло спілкування до найближчих та перевірених людей»? (Де 1 – абсолютно не згоден, 5 – абсолютно згоден)"
                field="communication_scale"
                options={COMMUNICATION_SCALE_OPTIONS}
                value={data.communication_scale}
                onChange={handleFieldChange('communication_scale')}
                submitted={submitted}
                inputRef={setRef('communication_scale')}
                errors={getErrors('communication_scale')}
            />

            {/* 7. Plan Change (Відмова від планів) - Радіо */}
            <RadioGroup
                label="7. Чи доводилося Вам за останній рік відмовлятися від довгострокових життєвих планів через суспільні зміни?"
                field="plan_change"
                options={PLAN_CHANGE_OPTIONS}
                value={data.plan_change}
                onChange={handleFieldChange('plan_change')}
                submitted={submitted}
                inputRef={setRef('plan_change')}
                errors={getErrors('plan_change')}
            />

            {/* 8. Strategy (Стратегія адаптації) - Радіо */}
            <RadioGroup
                label="8. Яку основну стратегію Ви використовуєте для збереження цілісності свого життя та цінностей в умовах невизначеності? (Оберіть одну основну)"
                field="strategy"
                options={STRATEGY_OPTIONS}
                value={data.strategy}
                onChange={handleFieldChange('strategy')}
                submitted={submitted}
                inputRef={setRef('strategy')}
                errors={getErrors('strategy')}
            />

            {/* 9. Support Resource (Головний ресурс підтримки) - Радіо */}
            <RadioGroup
                label="9. Що є Вашим головним ресурсом психологічної підтримки (адаптації) в умовах суспільних змін? (Оберіть один основний)"
                field="support_resource"
                options={SUPPORT_RESOURCE_OPTIONS}
                value={data.support_resource}
                onChange={handleFieldChange('support_resource')}
                submitted={submitted}
                inputRef={setRef('support_resource')}
                errors={getErrors('support_resource')}
            />

            {/* 10. Control Scale (Шкала відчуття контролю) - Радіо 1-5 */}
            <RadioGroup
                label="10. Наскільки Ви погоджуєтеся з твердженням: «За останні два роки моє відчуття контролю над власним майбутнім суттєво знизилося»? (Де 1 – абсолютно не згоден, 5 – абсолютно згоден)"
                field="control_scale"
                options={CONTROL_SCALE_OPTIONS}
                value={data.control_scale}
                onChange={handleFieldChange('control_scale')}
                submitted={submitted}
                inputRef={setRef('control_scale')}
                errors={getErrors('control_scale')}
            />

        </div>
    );
}