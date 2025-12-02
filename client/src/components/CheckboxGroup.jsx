    import React from 'react';

    // Використовуємо той самий компонент для відображення помилок, як і в інших файлах
    const ErrorMessages = ({ errors }) => errors.map((msg, idx) => (
        <p key={idx} className="mt-1 text-sm text-red-500">{msg}</p>
    ));

    // Використовуємо ту саму логіку стилів для контейнера
    const getContainerClasses = (errors) => {
        const baseClasses = 'p-4 rounded-lg border transition duration-200 space-y-3';
        return `${baseClasses} ${errors.length ? 'border-red-500 bg-red-50' : 'border-gray-300'}`;
    };

    /**
     * Компонент для групування прапорців (множинний вибір).
     *
     * @param {string} label - Заголовок групи.
     * @param {Array<Object>} options - Масив об'єктів { value: string, label: string }.
     * @param {Array<string>} selectedValues - Масив поточних обраних значень.
     * @param {Function} onChange - Обробник зміни, приймає (новий масив обраних значень).
     * @param {boolean} submitted - Чи була форма подана (для блокування).
     * @param {Array<string>} errors - Масив повідомлень про помилки.
     * @param {Ref} inputRef - Реф для прокрутки до групи.
     */
    export const CheckboxGroup = ({
                                      label,
                                      options,
                                      selectedValues,
                                      onChange,
                                      submitted,
                                      errors,
                                      inputRef
                                  }) => {
        const containerClasses = getContainerClasses(errors);

        // Обробник, який додає або видаляє значення з масиву
        const handleCheckboxChange = (optionValue) => {
            if (submitted) return;

            const isCurrentlySelected = selectedValues.includes(optionValue);

            let newSelectedValues;

            if (isCurrentlySelected) {
                // Видалити значення
                newSelectedValues = selectedValues.filter(v => v !== optionValue);
            } else {
                // Додати значення
                newSelectedValues = [...selectedValues, optionValue];
            }

            onChange(newSelectedValues);
        };

        return (
            <div className="mb-6" ref={inputRef}>
                <label className="block font-medium text-gray-700 mb-3">{label}</label>

                <div className={containerClasses}>
                    {options.map((option, idx) => {
                        const isChecked = selectedValues.includes(option.value);
                        const isDisabled = submitted;

                        const optionContainerClasses = `
                            flex items-center cursor-pointer p-2.5 rounded-lg transition duration-150
                            ${isChecked
                            ? 'bg-blue-50 border-blue-600'
                            : 'hover:bg-gray-50'
                        }
                            ${isDisabled ? 'opacity-60 cursor-not-allowed' : ''}
                        `;

                        // Кастомний чекбокс
                        const customCheckboxClasses = `
                            w-5 h-5 border-2 mr-3 flex items-center justify-center flex-shrink-0
                            rounded-md transition duration-150
                            ${isChecked
                            ? 'border-blue-600 bg-blue-600'
                            : 'border-gray-400 bg-white'
                        }
                        `;

                        // Іконка галочки (SVG)
                        const checkmarkSvg = (
                            <svg className={`w-3 h-3 text-white transition duration-150 ${isChecked ? 'opacity-100' : 'opacity-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                            </svg>
                        );

                        return (
                            <label
                                key={idx}
                                className={optionContainerClasses}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleCheckboxChange(option.value);
                                }}
                            >
                                <input
                                    type="checkbox"
                                    name={option.value}
                                    value={option.value}
                                    checked={isChecked}
                                    // Залишаємо onChange порожнім, оскільки вся логіка в onClick на label
                                    onChange={() => {}}
                                    disabled={isDisabled}
                                    className="absolute opacity-0 w-0 h-0"
                                />

                                <div className={customCheckboxClasses}>
                                    {checkmarkSvg}
                                </div>

                                <span className={`text-sm font-medium ${isDisabled ? 'text-gray-500' : 'text-gray-700'}`}>
                                    {option.label}
                                </span>
                            </label>
                        );
                    })}
                </div>

                <ErrorMessages errors={errors} />
            </div>
        );
    };