import React, { useState, useEffect, useCallback, useMemo } from 'react';

// Припускається, що ці імпорти є коректними
import {
    stressScaleQuestionsText,
    terminalValues,
    instrumentalValues,
    vitalityScaleQuestionsText
} from '../utils/values.js';
import { fetchStatistics, validateStatsKey } from '../utils/api.js';

// Імпорти уніфікованих компонентів
import { AnketaStatistics } from './AnketaStatistics';
import { RokichRankTable } from './RokichRankTable';
import { PieChartComponent } from './statistics/PieChartComponent';

// Імпорт спільних констант
// Припускається, що VITALITY_SCORE_LABELS також імпортуються звідси
import { COLORS, STRESS_SCORE_LABELS, VITALITY_SCORE_LABELS } from '../utils/chartHelpers.jsx';

// --- ОСНОВНИЙ КОМПОНЕНТ СТОРІНКИ ---

export default function StatisticsPage({ setView }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [keyInput, setKeyInput] = useState('');
    const [hasAccess, setHasAccess] = useState(false);
    const [keyLoading, setKeyLoading] = useState(false);

    const totalTerminalValues = terminalValues.length;
    const totalInstrumentalValues = instrumentalValues.length;

    // Мапа для швидкого отримання назви питання Стресу за номером
    const stressScaleQuestionsMap = useMemo(() => {
        return stressScaleQuestionsText.reduce((map, text, index) => {
            const key = (index + 1).toString();
            map[key] = text;
            return map;
        }, {});
    }, []);


    const vitalityScaleQuestionsMap = useMemo(() => {
        return vitalityScaleQuestionsText.reduce((map, text, index) => {
            const key = (index + 1).toString();
            map[key] = text;
            return map;
        }, {});
    }, []);


    // --- ЛОГІКА ДОСТУПУ (Залишається без змін) ---

    const loadStats = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchStatistics();
            setStats(data);
            setHasAccess(true);
        } catch (err) {
            setError(err.message || "Не вдалося завантажити статистику. Можливо, закінчився час сесії.");
            setHasAccess(false);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleKeySubmit = async (e) => {
        e.preventDefault();
        setKeyLoading(true);
        setError(null);
        try {
            const success = await validateStatsKey(keyInput);
            if (success) {
                setHasAccess(true);
                await loadStats();
            } else {
                setError("Невірний пароль доступу.");
            }
        } catch (err) {
            setError("Помилка мережі при перевірці пароля.");
        } finally {
            setKeyLoading(false);
        }
    };


    // --- РЕНДЕРИНГ ФОРМИ / СТАТУСІВ (Залишається без змін, окрім перевірок) ---
    if (!hasAccess) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl border border-blue-200">
                    <h1 className="text-3xl font-bold text-center mb-6 text-blue-600">
                        🔒 Доступ до Статистики
                    </h1>
                    <p className="text-center text-gray-600 mb-6">
                        Для перегляду зведених результатів введіть ключ доступу.
                    </p>
                    <form onSubmit={handleKeySubmit} className="space-y-4">
                        <input
                            type="password"
                            value={keyInput}
                            onChange={(e) => setKeyInput(e.target.value)}
                            placeholder="Введіть пароль..."
                            disabled={keyLoading}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                        />
                        {error && (
                            <p className="text-red-500 text-sm text-center font-medium">{error}</p>
                        )}
                        <button
                            type="submit"
                            disabled={keyLoading || keyInput.length === 0}
                            className="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-150 disabled:bg-gray-400"
                        >
                            {keyLoading ? 'Перевірка...' : 'Отримати доступ'}
                        </button>
                    </form>
                    <button
                        onClick={() => setView('test')}
                        className="mt-6 w-full text-center text-blue-500 hover:text-blue-700 transition"
                    >
                        Повернутися до тестування
                    </button>
                </div>
            </div>
        );
    }

    if (loading || keyLoading) return <div className="text-center p-10"><p className="text-xl text-blue-600">Завантаження статистики...</p></div>;
    if (error) return <div className="text-center p-10"><p className="text-xl text-red-600 font-bold">Помилка: {error}</p></div>;

    if (!stats || Object.keys(stats).length === 0 || stats.demographics.total_users === 0) return (
        <div className="text-center p-10">
            <p className="text-xl text-gray-500">❌ Даних для статистики поки що немає.</p>
            <button
                onClick={() => setView('test')}
                className="mt-6 w-full max-w-xs mx-auto px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition"
            >
                Повернутися
            </button>
        </div>
    );

    // --- ПІДГОТОВКА ДАНИХ ---
    const {
        demographics,
        stress_scale_distributions,
        rokich_terminal,
        rokich_instrumental,
        stress_score_frequency,
        stress_level_distribution,
        average_stress_score, // Використовуємо тут
        vitality_scale_distributions, // НОВЕ
        vitality_score_frequency,     // НОВЕ
        vitality_level_distribution,  // НОВЕ
        average_vitality_score        // НОВЕ
    } = stats;
    const totalUsers = demographics.total_users || 1;

    // Визначаємо ключі анкети, які буде відображати AnketaStatistics,
    // фільтруючи всі ключі, пов'язані з розрахунками балів.
    const anketaFieldKeys = Object.keys(demographics).filter(
        key => key !== 'total_users' &&
            key !== 'average_completion_time' &&
            key !== 'average_stress_score' &&
            key !== 'average_vitality_score' && // Додано фільтр для VS-10
            demographics[key] &&
            Object.keys(demographics[key]).length > 0
    );

    const sortedRokichTerminal = (rokich_terminal || []).sort((a, b) => a.average_rank - b.average_rank);
    const sortedRokichInstrumental = (rokich_instrumental || []).sort((a, b) => a.average_rank - b.average_rank);


    // --- РЕНДЕРИНГ ОСНОВНОЇ СТОРІНКИ СТАТИСТИКИ ---

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="w-full max-w-6xl mx-auto">
                <h1 className="text-3xl font-extrabold text-center mb-6 text-gray-800">
                    📈 Зведена Статистика Тестування
                </h1>

                <p className="text-center text-gray-500 mb-8 flex flex-col sm:flex-row justify-center items-center gap-4">
                    <span>
                        Відгуків: <span className="font-semibold text-lg text-blue-600">{totalUsers}</span>
                    </span>
                    <button
                        onClick={() => setView('test')}
                        className="px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition text-sm"
                    >
                        Повернутися до тесту
                    </button>
                </p>

                {/* --- СЕКЦІЯ 1: АНКЕТА (ДЕМОГРАФІЯ) --- */}
                <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">1. Статистика Анкети</h2>

                <AnketaStatistics
                    demographics={demographics}
                    fieldKeys={anketaFieldKeys}
                    // barChartKeys={[2, 3]}
                />


                {/* --- СЕКЦІЯ 2: РОКІЧ (Таблиці Рейтингу) --- */}
                <h2 className="text-2xl font-bold text-gray-800 mt-10 mb-6 border-b pb-2">2. Методика Рокіча (Середній Рейтинг)</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    <RokichRankTable
                        title="Термінальні цінності (Цілі життя)"
                        data={sortedRokichTerminal}
                        totalValuesCount={totalTerminalValues}
                    />

                    <RokichRankTable
                        title="Інструментальні цінності (Засоби)"
                        data={sortedRokichInstrumental}
                        totalValuesCount={totalInstrumentalValues}
                    />
                </div>

                {/* --- СЕКЦІЯ 3: СТРЕС (Шкала PSS-10) --- */}
                <h2 className="text-2xl font-bold text-gray-800 mt-10 mb-6 border-b pb-2">3. Шкала Сприйнятого Стресу (PSS-10)</h2>

                {/* 3.1. Загальний Розподіл за Рівнями Стресу (Кругова діаграма) */}
                {stress_level_distribution && Object.keys(stress_level_distribution).some(k => stress_level_distribution[k] > 0) && (
                    <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">
                            Загальний рівень сприйнятого стресу
                        </h3>
                        <p className="text-gray-600 mb-4">
                            Середній бал по групі: <span className="font-bold text-lg text-blue-600">{average_stress_score || 'N/A'}</span>.
                        </p>
                        <PieChartComponent
                            title="Розподіл учасників за рівнем стресу (Низький/Середній/Високий)"
                            data={Object.entries(stress_level_distribution)
                                .map(([name, count], index) => ({
                                    name: name,
                                    value: count,
                                    // Призначення кольорів: Низький (зелений), Середній (жовтий), Високий (червоний/помаранчевий)
                                    fill: index === 0 ? COLORS[3] : (index === 1 ? COLORS[2] : COLORS[5])
                                }))
                                .filter(d => d.value > 0)
                                .sort((a, b) => b.value - a.value)
                            }
                        />
                    </div>
                )}

                {/* 3.2. Детальний Список Частот Балів (0-40) */}
                {stress_score_frequency && Object.keys(stress_score_frequency).length > 0 && (
                    <div className="mt-8 mb-8 p-4 bg-gray-50 border border-gray-200 rounded-xl">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">
                            Детальний розподіл частот за кожним балом (0-40)
                        </h3>
                        <p className="text-gray-600 mb-4">
                            Показує точну кількість осіб, які набрали конкретний фінальний бал.
                        </p>

                        <div className="max-h-80 overflow-y-auto pr-2">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-200 sticky top-0">
                                <tr>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Фінальний бал</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Кількість осіб</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Відсоток</th>
                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                {Object.entries(stress_score_frequency)
                                    // Сортуємо бали як числа
                                    .sort(([scoreA], [scoreB]) => parseInt(scoreA) - parseInt(scoreB))
                                    .map(([score, count]) => {
                                        const percentage = ((count / totalUsers) * 100).toFixed(1);

                                        return (
                                            <tr key={score} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-4 py-2 whitespace-nowrap font-bold text-base text-gray-900">{score}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-base text-blue-600">{count}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-base text-gray-700">{percentage}%</td>
                                            </tr>
                                        );
                                    })
                                }
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}


                {/* 3.3. Частота відповідей по окремих питаннях (0-4) */}
                <h3 className="text-xl font-semibold text-gray-700 mb-4 mt-8">
                    Частота відповідей по окремих питаннях (0-4)
                </h3>

                <div className="grid grid-cols-1 gap-6">
                    {Object.entries(stress_scale_distributions || {}).map(([qKey, distribution]) => {
                        const cleanQKey = qKey.toString().replace('Q', '');
                        const questionText = stressScaleQuestionsMap[cleanQKey] || `Питання ${cleanQKey} (Назва не знайдена)`;

                        const pieData = Object.entries(distribution)
                            .map(([score, count]) => {
                                const numericScore = parseInt(score);
                                const label = STRESS_SCORE_LABELS[numericScore] || `Бал ${numericScore} (Невідомо)`;

                                return {
                                    name: `${numericScore}: ${label}`,
                                    value: count
                                };
                            })
                            .filter(d => d.value > 0)
                            // Сортуємо за числовим балом (0, 1, 2...)
                            .sort((a, b) => parseInt(a.name.split(':')[0]) - parseInt(b.name.split(':')[0]));

                        if (pieData.length === 0) return null;

                        return (
                            <PieChartComponent
                                key={qKey}
                                title={questionText}
                                data={pieData.map((d, i) => ({...d, fill: COLORS[i % COLORS.length]}))}
                                questionNumber={cleanQKey}
                            />
                        );
                    })}
                </div>

                {/* --- СЕКЦІЯ 4: ЖИТТЄВА СИЛА (Шкала VS-10) --- */}
                <h2 className="text-2xl font-bold text-gray-800 mt-10 mb-6 border-b pb-2">4. Шкала Життєвої Сили (VS-10)</h2>

                {/* 4.1. Загальний Розподіл за Рівнями Життєвої Сили (Кругова діаграма) */}
                {vitality_level_distribution && Object.keys(vitality_level_distribution).some(k => vitality_level_distribution[k] > 0) && (
                    <div className="mb-8 p-4 bg-green-50 border border-green-200 rounded-xl">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">
                            Загальний рівень життєвої сили (енергії)
                        </h3>
                        <p className="text-gray-600 mb-4">
                            Середній бал по групі: <span className="font-bold text-lg text-green-600">{average_vitality_score || 'N/A'}</span>.
                        </p>
                        <PieChartComponent
                            title="Розподіл учасників за рівнем життєвої сили (Низький/Середній/Високий)"
                            data={Object.entries(vitality_level_distribution)
                                .map(([name, count], index) => ({
                                    name: name,
                                    value: count,
                                    // Призначення кольорів: Низький (сірий), Середній (синій), Високий (зелений/фіолетовий)
                                    fill: index === 0 ? COLORS[5] : (index === 1 ? COLORS[0] : COLORS[3])
                                }))
                                .filter(d => d.value > 0)
                                .sort((a, b) => b.value - a.value)
                            }
                        />
                    </div>
                )}

                {/* 4.2. Детальний Список Частот Балів (0-40) */}
                {vitality_score_frequency && Object.keys(vitality_score_frequency).length > 0 && (
                    <div className="mt-8 mb-8 p-4 bg-gray-50 border border-gray-200 rounded-xl">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">
                            Детальний розподіл частот за кожним балом життєвої сили (0-40)
                        </h3>
                        <p className="text-gray-600 mb-4">
                            Показує точну кількість осіб, які набрали конкретний фінальний бал.
                        </p>

                        <div className="max-h-80 overflow-y-auto pr-2">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-200 sticky top-0">
                                <tr>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Фінальний бал</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Кількість осіб</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Відсоток</th>
                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                {Object.entries(vitality_score_frequency)
                                    // Сортуємо бали як числа
                                    .sort(([scoreA], [scoreB]) => parseInt(scoreA) - parseInt(scoreB))
                                    .map(([score, count]) => {
                                        const percentage = ((count / totalUsers) * 100).toFixed(1);

                                        return (
                                            <tr key={score} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-4 py-2 whitespace-nowrap font-bold text-base text-gray-900">{score}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-base text-green-600">{count}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-base text-gray-700">{percentage}%</td>
                                            </tr>
                                        );
                                    })
                                }
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}


                {/* 4.3. Частота відповідей по окремих питаннях (0-4) */}
                <h3 className="text-xl font-semibold text-gray-700 mb-4 mt-8">
                    Частота відповідей по окремих питаннях Життєвої Сили (0-4)
                </h3>

                <div className="grid grid-cols-1 gap-6">
                    {Object.entries(vitality_scale_distributions || {}).map(([qKey, distribution]) => {
                        const cleanQKey = qKey.toString().replace('Q', '') - 10;
                        const questionText = vitalityScaleQuestionsMap[cleanQKey] || `Питання ${cleanQKey} (Назва не знайдена)`;

                        const pieData = Object.entries(distribution)
                            .map(([score, count]) => {
                                const numericScore = parseInt(score);
                                const label = VITALITY_SCORE_LABELS[numericScore] || `Бал ${numericScore} (Невідомо)`;

                                return {
                                    name: `${numericScore}: ${label}`,
                                    value: count
                                };
                            })
                            .filter(d => d.value > 0)
                            // Сортуємо за числовим балом (0, 1, 2...)
                            .sort((a, b) => parseInt(a.name.split(':')[0]) - parseInt(b.name.split(':')[0]));

                        if (pieData.length === 0) return null;

                        return (
                            <PieChartComponent
                                key={qKey}
                                title={questionText}
                                data={pieData.map((d, i) => ({...d, fill: COLORS[i % COLORS.length]}))}
                                questionNumber={cleanQKey}
                            />
                        );
                    })}
                </div>

            </div>
        </div>
    );
}