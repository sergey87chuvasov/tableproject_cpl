// Основной объект приложения - УЛУЧШЕННАЯ ВЕРСИЯ
const TimeSheetApp = {
    // Система отметок (без изменений)
    marks: {
        'Я': { code: 'Я', name: 'Явка', hours: 8, color: '#059669', bgColor: '#ecfdf5' },
        'Н': { code: 'Н', name: 'Невыход', hours: 0, color: '#6b7280', bgColor: '#f9fafb' },
        'ОТ': { code: 'ОТ', name: 'Отпуск', hours: 8, color: '#0891b2', bgColor: '#f0f9ff' },
        'Б': { code: 'Б', name: 'Больничный', hours: 8, color: '#d97706', bgColor: '#fffbeb' },
        'ПР': { code: 'ПР', name: 'Прогул', hours: 0, color: '#dc2626', bgColor: '#fef2f2' },
        'С': { code: 'С', name: 'Сверхурочные', hours: 4, color: '#7c3aed', bgColor: '#f5f3ff' },
        'В': { code: 'В', name: 'Выходной', hours: 0, color: '#7c3aed', bgColor: '#f5f3ff' },
        'К': { code: 'К', name: 'Командировка', hours: 8, color: '#4f46e5', bgColor: '#eef2ff' },
        'У': { code: 'У', name: 'Учебный', hours: 8, color: '#7c2d12', bgColor: '#fef3c7' }
    },
    
    // Основные данные
    data: {
        employees: [],
        currentDate: new Date(),
        currentMonth: null,
        currentYear: null,
        daysInMonth: 0,
        selectedEmployees: new Set(),
        isDataChanged: false,
        lastSaveTime: null,
        history: [],
        historyIndex: -1,
        maxHistorySize: 50,
        currentTheme: 'light' 
    },
// Добавьте метод для переключения темы
toggleTheme: function() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    // Применяем тему
    html.setAttribute('data-theme', newTheme);
    this.data.currentTheme = newTheme;
    
    // Обновляем иконку и текст
    const icon = document.querySelector('#theme-toggle i');
    const label = document.querySelector('.theme-label');
    
    if (icon) {
        if (newTheme === 'dark') {
            icon.className = 'fas fa-sun';
            icon.style.color = '#fbbf24';
            if (label) label.textContent = 'Светлая';
        } else {
            icon.className = 'fas fa-moon';
            icon.style.color = '#1f2937';
            if (label) label.textContent = 'Темная';
        }
    }
    
    // Обновляем заголовок для немедленного отображения
    const headerTitle = document.querySelector('.header h1');
    const monthTitle = document.querySelector('#current-month');
    
    if (newTheme === 'dark') {
        if (headerTitle) headerTitle.style.color = 'white';
        if (monthTitle) monthTitle.style.color = '#e2e8f0';
    } else {
        if (headerTitle) headerTitle.style.color = '';
        if (monthTitle) monthTitle.style.color = '';
    }
    
    // Сохраняем тему
    localStorage.setItem('timesheet_theme', newTheme);
    
    // Показываем уведомление
    this.showNotification(
        `Тема изменена: ${newTheme === 'dark' ? 'Тёмная 🌙' : 'Светлая ☀️'}`,
        'info'
    );
},

// Добавьте метод для загрузки темы
loadTheme: function() {
    const savedTheme = localStorage.getItem('timesheet_theme') || 'light';
    const html = document.documentElement;
    
    html.setAttribute('data-theme', savedTheme);
    this.data.currentTheme = savedTheme;
    
    // Устанавливаем иконку
    const icon = document.querySelector('#theme-toggle i');
    if (icon) {
        icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
},
    
    
    // Инициализация
    init: function() {
        console.log('🚀 Инициализация приложения...');

        // Загружаем тему
        this.loadTheme();
        this.setCurrentDate();
        this.initEventListeners();
        this.loadFromLocalStorage();
        
        // Если нет сотрудников, генерируем тестовые данные
        if (this.data.employees.length === 0) {
            console.log('📝 Генерация тестовых данных...');
            this.generateSampleData();
        }
        
        this.initializeMonthData();
        this.generateTable();
        this.updateAnalytics();
        this.updateUI();
        this.startAutoSave();
        this.updateCurrentTime();
        setInterval(() => this.updateCurrentTime(), 1000);

        this.startAutoBackup();
        setTimeout(() => this.fixAllButtonsGlobally(), 2000);
        
        console.log('✅ Приложение готово к работе');

        

    },
    
    // Установка текущей даты
    setCurrentDate: function() {
        const now = new Date();
        this.data.currentDate = now;
        
        // Устанавливаем из сохраненных данных или текущую дату
        if (this.data.currentMonth === null || this.data.currentYear === null) {
            this.data.currentMonth = now.getMonth();
            this.data.currentYear = now.getFullYear();
        }
        
        this.data.daysInMonth = new Date(this.data.currentYear, this.data.currentMonth + 1, 0).getDate();
    },
    
    // Инициализация данных для текущего месяца
    initializeMonthData: function() {
        const monthKey = this.getMonthKey();
        console.log(`📅 Инициализация данных для месяца: ${monthKey}`);
        
        this.data.employees.forEach(employee => {
            if (!employee.hours) employee.hours = {};
            
            // Если для этого месяца нет данных - создаем пустые
            if (!employee.hours[monthKey]) {
                employee.hours[monthKey] = {};
                for (let day = 1; day <= this.data.daysInMonth; day++) {
                    employee.hours[monthKey][day] = {
                        mark: '',
                        hours: 0,
                        createdAt: new Date().toISOString()
                    };
                }
            }
        });
    },

     // Генерация таблицы
    generateTable: function() {
        console.log('📊 Генерация таблицы...');
        this.generateDayHeaders();
        this.generateEmployeesRows();
        this.updateMonthHeader();
        this.attachCellEventListeners();
        this.fixTableZIndex(); // ФИКС ДЛЯ Z-INDEX
    },
    
    // ФИКС ДЛЯ Z-INDEX - чтобы заголовки не накладывались
    fixTableZIndex: function() {
        const table = document.querySelector('.time-table');
        if (!table) return;
        
        // Заголовки дней
        table.querySelectorAll('thead th').forEach(th => {
            th.style.zIndex = '20';
            th.style.position = 'sticky';
            th.style.top = '0';
            th.style.background = '#f8f9fa';
        });
        
        // Фиксированные колонки
        table.querySelectorAll('th:nth-child(-n+6)').forEach(th => {
            th.style.zIndex = '30';
        });
        
        table.querySelectorAll('td:nth-child(-n+6)').forEach(td => {
            td.style.zIndex = '10';
        });
    },
    
    // Генерация заголовков дней
    generateDayHeaders: function() {
        const dayNumbersRow = document.querySelector('.day-numbers');
        dayNumbersRow.innerHTML = '';
        
        const daysHeader = document.querySelector('.days-header');
        daysHeader.colSpan = this.data.daysInMonth;
        daysHeader.textContent = `Дни месяца (${this.data.daysInMonth} дней)`;
        
        const today = new Date();
        
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            const th = document.createElement('th');
            th.textContent = day;
            
            const dayDate = new Date(this.data.currentYear, this.data.currentMonth, day);
            const dayOfWeek = dayDate.getDay();
            
            // Выходные
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                th.classList.add('weekend');
                th.title = dayOfWeek === 0 ? 'Воскресенье' : 'Суббота';
            }
            
            // Сегодняшний день
            const isToday = 
                this.data.currentYear === today.getFullYear() &&
                this.data.currentMonth === today.getMonth() &&
                day === today.getDate();
            
            if (isToday) {
                th.classList.add('today');
                th.innerHTML = `${day}<br><small>Сегодня</small>`;
            }
            
            dayNumbersRow.appendChild(th);
        }
    },
    
    // Генерация строк сотрудников
    generateEmployeesRows: function() {
        const tbody = document.getElementById('employees-tbody');
        tbody.innerHTML = '';
        
        if (this.data.employees.length === 0) {
            const emptyRow = document.createElement('tr');
            const emptyCell = document.createElement('td');
            emptyCell.colSpan = 38;
            emptyCell.textContent = 'Нет данных о сотрудниках';
            emptyCell.style.textAlign = 'center';
            emptyCell.style.padding = '2rem';
            emptyRow.appendChild(emptyCell);
            tbody.appendChild(emptyRow);
            return;
        }
        
        const monthKey = this.getMonthKey();
        const today = new Date();
        
        let visibleCount = 0;
        
        this.data.employees.forEach((employee, index) => {
            if (employee.hidden) return;
            
            visibleCount++;
            
            const tr = document.createElement('tr');
            tr.dataset.employeeId = employee.id;
            
            // Чекбокс выбора
            const tdCheckbox = document.createElement('td');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'employee-checkbox';
            checkbox.dataset.employeeId = employee.id;
            checkbox.addEventListener('change', (e) => this.toggleEmployeeSelection(employee.id, e.target.checked));
            checkbox.checked = this.data.selectedEmployees.has(employee.id);
            tdCheckbox.appendChild(checkbox);
            tr.appendChild(tdCheckbox);
            
            // Порядковый номер
            const tdNum = document.createElement('td');
            tdNum.textContent = visibleCount;
            tr.appendChild(tdNum);
            
            // ФИО
            const tdName = document.createElement('td');
            tdName.textContent = employee.fullName;
            tr.appendChild(tdName);
            
            // Отдел
            const tdDept = document.createElement('td');
            tdDept.textContent = employee.department;
            tr.appendChild(tdDept);
            
            // Должность
            const tdPos = document.createElement('td');
            tdPos.textContent = employee.position;
            tr.appendChild(tdPos);
            
            // Табельный номер
            const tdId = document.createElement('td');
            tdId.textContent = employee.employeeId;
            tr.appendChild(tdId);
            
            // Ячейки дней с отметками
            let chartData = [];
            let totalHours = 0;
            let daysWithData = 0;
            
            // Убедимся, что данные для месяца существуют
            if (!employee.hours[monthKey]) {
                employee.hours[monthKey] = {};
                for (let day = 1; day <= this.data.daysInMonth; day++) {
                    employee.hours[monthKey][day] = {
                        mark: '',
                        hours: 0,
                        createdAt: new Date().toISOString()
                    };
                }
            }
            
            for (let day = 1; day <= this.data.daysInMonth; day++) {
                const td = document.createElement('td');
                td.classList.add('mark-cell');
                td.dataset.day = day;
                td.dataset.employeeId = employee.id;
                
                // Получаем данные для дня
                const dayData = employee.hours[monthKey][day] || { mark: '', hours: 0 };
                const markCode = dayData.mark || '';
                const hours = dayData.hours || 0;
                
                // Добавляем в общие расчеты
                totalHours += hours;
                if (hours > 0) {
                    daysWithData++;
                }
                
                // Устанавливаем содержимое
                if (markCode && this.marks[markCode]) {
                    const mark = this.marks[markCode];
                    td.textContent = markCode;
                    td.style.backgroundColor = mark.bgColor;
                    td.style.color = mark.color;
                    td.style.fontWeight = 'bold';
                    
                    // Добавляем подсказку
                    const tooltip = document.createElement('div');
                    tooltip.className = 'mark-tooltip';
                    tooltip.textContent = `${mark.name} (${hours}ч)`;
                    td.appendChild(tooltip);
                } else if (hours > 0) {
                    td.textContent = Number.isInteger(hours) ? hours : hours.toFixed(1);
                    td.style.color = '#1f2937';
                    td.style.fontWeight = '500';
                }
                
                // Подсветка сегодняшнего дня
                const isToday = 
                    this.data.currentYear === today.getFullYear() &&
                    this.data.currentMonth === today.getMonth() &&
                    day === today.getDate();
                
                if (isToday) {
                    td.classList.add('today');
                }
                
                // Выходные
                const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
                if (dayOfWeek === 0 || dayOfWeek === 6) {
                    td.classList.add('weekend');
                }
                
                // Данные для графика
                chartData.push({
                    day: day,
                    hours: hours,
                    hasData: hours > 0
                });
                
                // Обработчик клика
                td.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    this.showMarkModal(employee.id, day);
                });
                
                tr.appendChild(td);
            }
            
            // Мини-график - ТОЛЬКО для дней с данными
            const tdChart = document.createElement('td');
            tdChart.className = 'chart-cell';
            
            const chart = document.createElement('div');
            chart.className = 'mini-chart';
            
            // Вычисляем средние часы
            const averageHours = daysWithData > 0 ? (totalHours / daysWithData).toFixed(1) : '0';
            const averageSpan = document.createElement('div');
            averageSpan.className = 'chart-average';
            averageSpan.textContent = averageHours;
            averageSpan.title = `Среднее: ${averageHours}ч/день`;
            averageSpan.style.cssText = `
                position: absolute;
                top: 2px;
                left: 2px;
                font-size: 0.7rem;
                color: var(--color-gray-600);
                font-weight: 600;
                background: rgba(255, 255, 255, 0.8);
                padding: 1px 3px;
                border-radius: 2px;
                z-index: 1;
            `;
            chart.appendChild(averageSpan);
            
            // Создаем график только для дней с данными
            const daysWithHours = chartData.filter(item => item.hours > 0);
            
            if (daysWithHours.length > 0) {
                const maxHours = Math.max(...daysWithHours.map(item => item.hours), 1);
                
                // Создаем 31 колонку (для января)
                for (let day = 1; day <= this.data.daysInMonth; day++) {
                    const barContainer = document.createElement('div');
                    barContainer.className = 'bar-container';
                    barContainer.style.cssText = `
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: flex-end;
                        height: 100%;
                        position: relative;
                    `;
                    
                    const dayData = chartData[day - 1];
                    
                    if (dayData.hours > 0) {
                        const barHeight = (dayData.hours / maxHours * 25);
                        const bar = document.createElement('div');
                        bar.className = 'chart-bar';
                        bar.style.height = barHeight + 'px';
                        bar.title = `${day} день: ${dayData.hours}ч`;
                        
                        // Градиент в зависимости от количества часов
                        if (dayData.hours >= 8) {
                            bar.style.background = 'linear-gradient(to top, #059669, #10b981)';
                        } else if (dayData.hours >= 4) {
                            bar.style.background = 'linear-gradient(to top, #3b82f6, #60a5fa)';
                        } else {
                            bar.style.background = 'linear-gradient(to top, #f59e0b, #fbbf24)';
                        }
                        
                        barContainer.appendChild(bar);
                        
                        // Подпись дня (только для дней с данными)
                        const dayLabel = document.createElement('div');
                        dayLabel.className = 'bar-day-label';
                        dayLabel.textContent = day;
                        dayLabel.style.cssText = `
                            font-size: 0.6rem;
                            color: var(--color-gray-500);
                            margin-top: 2px;
                        `;
                        barContainer.appendChild(dayLabel);
                    } else {
                        // Для дней без данных - пустая колонка
                        const emptyBar = document.createElement('div');
                        emptyBar.className = 'chart-bar-empty';
                        emptyBar.style.cssText = `
                            height: 1px;
                            width: 100%;
                            background-color: var(--color-gray-300);
                            opacity: 0.3;
                        `;
                        barContainer.appendChild(emptyBar);
                    }
                    
                    chart.appendChild(barContainer);
                }
            } else {
                // Если нет данных, показываем сообщение
                const noData = document.createElement('div');
                noData.className = 'no-chart-data';
                noData.textContent = 'нет данных';
                noData.style.cssText = `
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    width: 100%;
                    font-size: 0.75rem;
                    color: var(--color-gray-500);
                    font-style: italic;
                `;
                chart.appendChild(noData);
            }
            
            tdChart.appendChild(chart);
            tr.appendChild(tdChart);
            
            // Подсветка выбранных строк
            if (this.data.selectedEmployees.has(employee.id)) {
                tr.classList.add('selected');
            }
            
            tbody.appendChild(tr);
        });
        
        document.getElementById('total-employees').textContent = visibleCount;
    },
    
    // ПАВЕЛ АНАЛИТИКИ - ИСПРАВЛЕННЫЙ РАСЧЕТ
    updateAnalytics: function() {
        let totalHoursAll = 0;
        let totalDaysAll = 0;
        let presentCount = 0;
        let absentCount = 0;
        let overtimeTotal = 0;
        let activeEmployees = 0;
        
        const monthKey = this.getMonthKey();
        const today = new Date();
        const currentDay = today.getDate();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        // Подсчет только для видимых сотрудников
        const visibleEmployees = this.data.employees.filter(e => !e.hidden);
        
        visibleEmployees.forEach(employee => {
            let employeeHours = 0;
            let employeeDays = 0;
            let employeePresentToday = false;
            let employeeWorkedDays = 0;
            
            if (employee.hours && employee.hours[monthKey]) {
                for (let day = 1; day <= this.data.daysInMonth; day++) {
                    const dayData = employee.hours[monthKey][day] || { mark: '', hours: 0 };
                    const hours = dayData.hours || 0;
                    
                    // Считаем только прошедшие дни
                    const dayDate = new Date(this.data.currentYear, this.data.currentMonth, day);
                    const isPastDay = dayDate < today;
                    
                    if (hours > 0 && isPastDay) {
                        employeeHours += hours;
                        employeeDays++;
                        employeeWorkedDays++;
                        
                        // Считаем переработку (больше 8 часов)
                        if (hours > 8) {
                            overtimeTotal += (hours - 8);
                        }
                    }
                    
                    // Проверяем сегодняшний день
                    if (this.data.currentYear === currentYear &&
                        this.data.currentMonth === currentMonth &&
                        day === currentDay) {
                        
                        const dayOfWeek = new Date(currentYear, currentMonth, day).getDay();
                        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                        
                        // Считаем явку только для рабочих дней
                        if (!isWeekend) {
                            if (hours > 0) {
                                employeePresentToday = true;
                            }
                        }
                    }
                }
            }
            
            // Добавляем в общие расчеты
            totalHoursAll += employeeHours;
            totalDaysAll += employeeWorkedDays;
            
            if (employeeDays > 0) {
                activeEmployees++;
            }
            
            // Проверка на присутствие сегодня
            if (employeePresentToday) {
                presentCount++;
            }
        });
        
        // Рассчитываем показатели
        const avgHours = totalDaysAll > 0 ? (totalHoursAll / totalDaysAll).toFixed(1) : '0';
        
        // Посещаемость: отношение сотрудников, которые сегодня работали, к общему числу
        const totalVisibleCount = visibleEmployees.length;
        const attendanceRate = totalVisibleCount > 0 ? 
            Math.round((presentCount / totalVisibleCount) * 100) : 0;
        
        // Пропуски: сотрудники, которые сегодня не работали (только рабочие дни)
        const dayOfWeek = today.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        const isSameMonth = this.data.currentYear === currentYear && 
                           this.data.currentMonth === currentMonth;
        
        let actualAbsentCount = 0;
        
        if (isSameMonth && !isWeekend) {
            actualAbsentCount = totalVisibleCount - presentCount;
        }
        
        // Обновляем панель
        document.getElementById('avg-hours').textContent = avgHours;
        document.getElementById('attendance-rate').textContent = attendanceRate + '%';
        document.getElementById('absent-count').textContent = actualAbsentCount;
        document.getElementById('overtime-hours').textContent = overtimeTotal.toFixed(1);
        document.getElementById('active-employees').textContent = activeEmployees;
    },
    
    // Обновление строки сотрудника
    updateEmployeeRow: function(employeeId) {
        const row = document.querySelector(`tr[data-employee-id="${employeeId}"]`);
        if (!row) return;
        
        const employee = this.data.employees.find(emp => emp.id == employeeId);
        if (!employee) return;
        
        const monthKey = this.getMonthKey();
        const today = new Date();
        let chartData = [];
        let totalHours = 0;
        let daysWithData = 0;
        
        // Убедимся, что данные для месяца существуют
        if (!employee.hours[monthKey]) {
            employee.hours[monthKey] = {};
            for (let d = 1; d <= this.data.daysInMonth; d++) {
                employee.hours[monthKey][d] = {
                    mark: '',
                    hours: 0,
                    createdAt: new Date().toISOString()
                };
            }
        }
        
        // Обновляем ячейки дней
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            const cell = row.querySelector(`td[data-day="${day}"]`);
            if (!cell) continue;
            
            // Получаем данные
            const dayData = employee.hours[monthKey][day] || { mark: '', hours: 0 };
            const markCode = dayData.mark || '';
            const hours = dayData.hours || 0;
            
            // Добавляем в общие расчеты
            totalHours += hours;
            if (hours > 0) {
                daysWithData++;
            }
            
            // Очищаем ячейку
            cell.textContent = '';
            cell.style.backgroundColor = '';
            cell.style.color = '';
            cell.style.fontWeight = '';
            
            // Удаляем старые подсказки
            const oldTooltip = cell.querySelector('.mark-tooltip');
            if (oldTooltip) oldTooltip.remove();
            
            // Заполняем новыми данными
            if (markCode && this.marks[markCode]) {
                const mark = this.marks[markCode];
                cell.textContent = markCode;
                cell.style.backgroundColor = mark.bgColor;
                cell.style.color = mark.color;
                cell.style.fontWeight = 'bold';
                
                // Новая подсказка
                const tooltip = document.createElement('div');
                tooltip.className = 'mark-tooltip';
                tooltip.textContent = `${mark.name} (${hours}ч)`;
                cell.appendChild(tooltip);
            } else if (hours > 0) {
                cell.textContent = Number.isInteger(hours) ? hours : hours.toFixed(1);
                cell.style.color = '#1f2937';
                cell.style.fontWeight = '500';
            }
            
            // Обновляем классы
            cell.classList.remove('today', 'weekend');
            
            const isToday = 
                this.data.currentYear === today.getFullYear() &&
                this.data.currentMonth === today.getMonth() &&
                day === today.getDate();
            
            if (isToday) {
                cell.classList.add('today');
            }
            
            const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                cell.classList.add('weekend');
            }
            
            chartData.push({
                day: day,
                hours: hours,
                hasData: hours > 0
            });
        }
        
        // Обновляем мини-график
        const chartCell = row.querySelector('.chart-cell');
        if (chartCell) {
            chartCell.innerHTML = '';
            
            const chart = document.createElement('div');
            chart.className = 'mini-chart';
            
            // Вычисляем средние часы
            const averageHours = daysWithData > 0 ? (totalHours / daysWithData).toFixed(1) : '0';
            const averageSpan = document.createElement('div');
            averageSpan.className = 'chart-average';
            averageSpan.textContent = averageHours;
            averageSpan.title = `Среднее: ${averageHours}ч/день`;
            averageSpan.style.cssText = `
                position: absolute;
                top: 2px;
                left: 2px;
                font-size: 0.7rem;
                color: var(--color-gray-600);
                font-weight: 600;
                background: rgba(255, 255, 255, 0.8);
                padding: 1px 3px;
                border-radius: 2px;
                z-index: 1;
            `;
            chart.appendChild(averageSpan);
            
            // Создаем график
            const daysWithHours = chartData.filter(item => item.hours > 0);
            
            if (daysWithHours.length > 0) {
                const maxHours = Math.max(...daysWithHours.map(item => item.hours), 1);
                
                for (let day = 1; day <= this.data.daysInMonth; day++) {
                    const barContainer = document.createElement('div');
                    barContainer.className = 'bar-container';
                    barContainer.style.cssText = `
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: flex-end;
                        height: 100%;
                        position: relative;
                    `;
                    
                    const dayData = chartData[day - 1];
                    
                    if (dayData.hours > 0) {
                        const barHeight = (dayData.hours / maxHours * 25);
                        const bar = document.createElement('div');
                        bar.className = 'chart-bar';
                        bar.style.height = barHeight + 'px';
                        bar.title = `${day} день: ${dayData.hours}ч`;
                        
                        if (dayData.hours >= 8) {
                            bar.style.background = 'linear-gradient(to top, #059669, #10b981)';
                        } else if (dayData.hours >= 4) {
                            bar.style.background = 'linear-gradient(to top, #3b82f6, #60a5fa)';
                        } else {
                            bar.style.background = 'linear-gradient(to top, #f59e0b, #fbbf24)';
                        }
                        
                        barContainer.appendChild(bar);
                        
                        const dayLabel = document.createElement('div');
                        dayLabel.className = 'bar-day-label';
                        dayLabel.textContent = day;
                        dayLabel.style.cssText = `
                            font-size: 0.6rem;
                            color: var(--color-gray-500);
                            margin-top: 2px;
                        `;
                        barContainer.appendChild(dayLabel);
                    } else {
                        const emptyBar = document.createElement('div');
                        emptyBar.className = 'chart-bar-empty';
                        emptyBar.style.cssText = `
                            height: 1px;
                            width: 100%;
                            background-color: var(--color-gray-300);
                            opacity: 0.3;
                        `;
                        barContainer.appendChild(emptyBar);
                    }
                    
                    chart.appendChild(barContainer);
                }
            } else {
                const noData = document.createElement('div');
                noData.className = 'no-chart-data';
                noData.textContent = 'нет данных';
                noData.style.cssText = `
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    width: 100%;
                    font-size: 0.75rem;
                    color: var(--color-gray-500);
                    font-style: italic;
                `;
                chart.appendChild(noData);
            }
            
            chartCell.appendChild(chart);
        }
        
        this.updateAnalytics();
    },
    
    // Инициализация обработчиков событий
    initEventListeners: function() {
        console.log('🔗 Инициализация обработчиков событий...');
        
        // Навигация по месяцам
        document.getElementById('prev-month').addEventListener('click', () => this.prevMonth());
        document.getElementById('next-month').addEventListener('click', () => this.nextMonth());
        document.getElementById('current-month-btn').addEventListener('click', () => this.goToCurrentMonth());
        
        // Основные кнопки
        document.getElementById('add-employee').addEventListener('click', () => this.showAddEmployeeModal());
        document.getElementById('edit-employee').addEventListener('click', () => this.showEditEmployeeModal());
        document.getElementById('delete-employee').addEventListener('click', () => this.showDeleteConfirmModal());
        document.getElementById('save-btn').addEventListener('click', () => this.saveToLocalStorage());
        document.getElementById('print-btn').addEventListener('click', () => this.showPrintModal());
        document.getElementById('export-btn').addEventListener('click', () => this.exportToExcel());
        
        // Кнопки новых функций
        document.getElementById('templates-btn').addEventListener('click', () => this.showTemplatesModal());
        document.getElementById('group-operations-btn').addEventListener('click', () => this.showGroupOperationsModal());
        document.getElementById('planning-btn').addEventListener('click', () => this.showPlanningModal());

        document.getElementById('backup-btn').addEventListener('click', () => {
            TimeSheetApp.exportBackup();
        });
        
        // Поиск - УЛУЧШЕННЫЙ с debounce
        let searchTimeout;
        document.getElementById('search-input').addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.filterEmployees(e.target.value);
            }, 300);
        });
        
        document.getElementById('clear-search').addEventListener('click', () => {
            document.getElementById('search-input').value = '';
            this.filterEmployees('');
        });
        
        // Выбор всех
        document.getElementById('select-all').addEventListener('change', (e) => this.toggleSelectAll(e.target.checked));
        
        // Модальные окна - закрытие
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => this.closeAllModals());
        });
        
        // Вид таблицы
        document.getElementById('view-default').addEventListener('click', () => this.switchView('default'));
        document.getElementById('view-compact').addEventListener('click', () => this.switchView('compact'));
        
        // Сохранение сотрудника
        document.getElementById('save-employee').addEventListener('click', () => this.saveEmployee());
        
        // Подтверждение удаления
        document.getElementById('confirm-delete').addEventListener('click', () => this.deleteSelectedEmployees());
        
        // Печать
        document.getElementById('do-print').addEventListener('click', () => this.printTable());
        
        // Планировщик
        document.getElementById('apply-planning').addEventListener('click', () => this.applyPlanning());
        
        // Обработчики для кнопок отсутствия в планировщике
        document.querySelectorAll('.btn-absence').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.btn-absence').forEach(b => b.classList.remove('active'));
                e.target.closest('.btn-absence').classList.add('active');
            });
        });
        
        // Сохранение при закрытии вкладки
        window.addEventListener('beforeunload', (e) => {
            if (this.data.isDataChanged) {
                e.preventDefault();
                e.returnValue = 'У вас есть несохраненные изменения. Вы уверены, что хотите покинуть страницу?';
            }
        });
        
        // Горячие клавиши
        document.addEventListener('keydown', (e) => {
            // Ctrl+S - сохранение
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                this.saveToLocalStorage();
            }
            // Ctrl+Z - отмена
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                this.undo();
            }
            // Ctrl+Y или Ctrl+Shift+Z - повтор
            if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
                e.preventDefault();
                this.redo();
            }
            // Escape - закрыть модальные окна
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // Удаляем тултипы при скролле
        window.addEventListener('scroll', () => {
            const tooltips = document.querySelectorAll('.employee-stats-tooltip');
            tooltips.forEach(tooltip => tooltip.remove());
            });
        
        // Закрытие модалок по клику на фон
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeAllModals();
                }
            });
        });

        // Тема
document.getElementById('theme-toggle').addEventListener('click', () => {
    this.toggleTheme();
});
    },
    
    // Генерация таблицы
    generateTable: function() {
        console.log('📊 Генерация таблицы...');
        this.generateDayHeaders();
        this.generateEmployeesRows();
        this.updateMonthHeader();
        this.attachCellEventListeners();
    },
    
    // Генерация заголовков дней - ИСПРАВЛЕННЫЙ
    generateDayHeaders: function() {
        const dayNumbersRow = document.querySelector('.day-numbers');
        dayNumbersRow.innerHTML = '';
        
        const daysHeader = document.querySelector('.days-header');
        daysHeader.colSpan = this.data.daysInMonth;
        daysHeader.textContent = `Дни месяца (${this.data.daysInMonth} дней)`;
        
        const today = new Date(); // Текущая дата
        
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            const th = document.createElement('th');
            th.textContent = day;
            
            const dayDate = new Date(this.data.currentYear, this.data.currentMonth, day);
            const dayOfWeek = dayDate.getDay();
            
            // Выходные
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                th.classList.add('weekend');
                th.title = dayOfWeek === 0 ? 'Воскресенье' : 'Суббота';
            }
            
            // Сегодняшний день - ПРАВИЛЬНОЕ ОПРЕДЕЛЕНИЕ
            const isToday = 
                this.data.currentYear === today.getFullYear() &&
                this.data.currentMonth === today.getMonth() &&
                day === today.getDate();
            
            if (isToday) {
                th.classList.add('today');
                th.innerHTML = `${day}<br><small>Сегодня</small>`;
            }
            
            dayNumbersRow.appendChild(th);
        }
    },
    
    // Генерация тестовых данных - ИСПРАВЛЕННЫЙ
    generateSampleData: function() {
    console.log('📝 Генерация КОРРЕКТНЫХ тестовых данных...');
    
    const departments = ['ИТ', 'Бухгалтерия', 'Отдел продаж', 'Производство', 'Логистика', 'Маркетинг', 'Кадры'];
    const positions = ['Разработчик', 'Бухгалтер', 'Менеджер', 'Инженер', 'Дизайнер', 'Аналитик', 'Тестировщик', 'Директор', 'Секретарь'];
    const names = [
        'Иванов Иван Иванович', 'Петрова Анна Сергеевна', 'Сидоров Владимир Васильевич', 
        'Кузнецова Ольга Петровна', 'Смирнов Дмитрий Алексеевич', 'Васильева Екатерина Константиновна',
        'Попов Михаил Сергеевич', 'Лебедева Татьяна Игоревна', 'Козлов Алексей Владимирович',
        'Новикова Светлана Петровна', 'Федоров Игорь Леонидович', 'Морозова Надежда Дмитриевна',
        'Волков Павел Михайлович', 'Алексеева Людмила Николаевна', 'Семенов Роман Олегович',
        'Егорова Мария Викторовна', 'Павлов Кирилл Иванович', 'Ковалева Анна Александровна',
        'Орлов Денис Сергеевич', 'Андреева Татьяна Константиновна', 'Макаров Виктор Петрович',
        'Никитина Ольга Владимировна', 'Захаров Илья Николаевич', 'Зайцева Елена Михайловна',
        'Соловьев Петр Анатольевич'
    ];
    
    this.data.employees = [];
    
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    const currentDay = today.getDate();
    
    for (let i = 0; i < 25; i++) {
        const employee = {
            id: Date.now() + i,
            fullName: names[i],
            department: departments[Math.floor(Math.random() * departments.length)],
            position: positions[Math.floor(Math.random() * positions.length)],
            employeeId: 1000 + i,
            hours: {},
            note: '',
            defaultHours: 8,
            createdAt: new Date().toISOString(),
            hidden: false
        };
        
        // Инициализируем часы для текущего месяца
        const monthKey = this.getMonthKey();
        employee.hours[monthKey] = {};
        
        // Заполняем данные ТОЛЬКО для ПРОШЕДШИХ дней текущего месяца
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            const dayDate = new Date(this.data.currentYear, this.data.currentMonth, day);
            const dayOfWeek = dayDate.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            
            // Проверяем, что день уже прошел (только для текущего месяца)
            const isPastDay = (this.data.currentYear === currentYear && 
                              this.data.currentMonth === currentMonth && 
                              day < currentDay) ||
                             (this.data.currentYear < currentYear) ||
                             (this.data.currentYear === currentYear && this.data.currentMonth < currentMonth);
            
            if (isPastDay) {
                if (!isWeekend) {
                    // РАБОЧИЙ ДЕНЬ
                    const worksToday = Math.random() > 0.1; // 90% работают
                    
                    if (worksToday) {
                        // Работает - ставим 8 часов и отметку "Я"
                        employee.hours[monthKey][day] = {
                            mark: 'Я',
                            hours: 8,
                            autoGenerated: true,
                            createdAt: new Date().toISOString()
                        };
                    } else {
                        // Не работает в рабочий день - это ПРОПУСК
                        employee.hours[monthKey][day] = {
                            mark: '', // НИКАКОЙ отметки - это пропуск!
                            hours: 0,
                            autoGenerated: true,
                            createdAt: new Date().toISOString()
                        };
                    }
                } else {
                    // ВЫХОДНОЙ ДЕНЬ (суббота/воскресенье)
                    employee.hours[monthKey][day] = {
                        mark: 'В', // Выходной
                        hours: 0,  // Всегда 0 часов в выходной!
                        autoGenerated: true,
                        createdAt: new Date().toISOString()
                    };
                }
            } else {
                // БУДУЩИЕ ДНИ - оставляем пустыми
                employee.hours[monthKey][day] = {
                    mark: '',
                    hours: 0,
                    createdAt: new Date().toISOString()
                };
            }
        }
        
        this.data.employees.push(employee);
    }
    
    this.markDataChanged();
    console.log(`✅ Сгенерировано ${this.data.employees.length} КОРРЕКТНЫХ тестовых сотрудников`);
},
    
    // Генерация строк сотрудников - ИСПРАВЛЕННЫЙ (с фиксом для графиков)
    generateEmployeesRows: function() {
        const tbody = document.getElementById('employees-tbody');
        tbody.innerHTML = '';
        
        if (this.data.employees.length === 0) {
            const emptyRow = document.createElement('tr');
            const emptyCell = document.createElement('td');
            emptyCell.colSpan = 38;
            emptyCell.textContent = 'Нет данных о сотрудниках';
            emptyCell.style.textAlign = 'center';
            emptyCell.style.padding = '2rem';
            emptyRow.appendChild(emptyCell);
            tbody.appendChild(emptyRow);
            return;
        }
        
        const monthKey = this.getMonthKey();
        const today = new Date();
        
        let visibleCount = 0;
        
        this.data.employees.forEach((employee, index) => {
            if (employee.hidden) return;
            
            visibleCount++;
            
            const tr = document.createElement('tr');
            tr.dataset.employeeId = employee.id;
            
            // Чекбокс выбора
            const tdCheckbox = document.createElement('td');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'employee-checkbox';
            checkbox.dataset.employeeId = employee.id;
            checkbox.addEventListener('change', (e) => this.toggleEmployeeSelection(employee.id, e.target.checked));
            checkbox.checked = this.data.selectedEmployees.has(employee.id);
            tdCheckbox.appendChild(checkbox);
            tr.appendChild(tdCheckbox);
            
            // Порядковый номер
            const tdNum = document.createElement('td');
            tdNum.textContent = visibleCount;
            tr.appendChild(tdNum);
            
            // ФИО
            const tdName = document.createElement('td');
            tdName.textContent = employee.fullName;
            tdName.className = 'employee-name-cell';
            tdName.addEventListener('mouseenter', () => {
            this.showEmployeeStatsTooltip(employee.id, tdName);
                });
            tr.appendChild(tdName);
            
            // Отдел
            const tdDept = document.createElement('td');
            tdDept.textContent = employee.department;
            tr.appendChild(tdDept);
            
            // Должность
            const tdPos = document.createElement('td');
            tdPos.textContent = employee.position;
            tr.appendChild(tdPos);
            
            // Табельный номер
            const tdId = document.createElement('td');
            tdId.textContent = employee.employeeId;
            tr.appendChild(tdId);
            
            // Ячейки дней с отметками
            let chartData = [];
            let totalHours = 0;
            let daysWithData = 0;
            
            // УБЕДИТЕСЬ, ЧТО ДАННЫЕ ДЛЯ МЕСЯЦА СУЩЕСТВУЮТ
            if (!employee.hours[monthKey]) {
                employee.hours[monthKey] = {};
                for (let day = 1; day <= this.data.daysInMonth; day++) {
                    employee.hours[monthKey][day] = {
                        mark: '',
                        hours: 0,
                        createdAt: new Date().toISOString()
                    };
                }
            }
            
            for (let day = 1; day <= this.data.daysInMonth; day++) {
                const td = document.createElement('td');
                td.classList.add('mark-cell');
                td.dataset.day = day;
                td.dataset.employeeId = employee.id;
                
                // Получаем данные для дня
                const dayData = employee.hours[monthKey][day] || { mark: '', hours: 0 };
                const markCode = dayData.mark || '';
                const hours = dayData.hours || 0;
                
                // Добавляем в общие расчеты
                totalHours += hours;
                if (hours > 0) {
                    daysWithData++;
                }
                
                // Устанавливаем содержимое
                if (markCode && this.marks[markCode]) {
                    const mark = this.marks[markCode];
                    td.textContent = markCode;
                    td.style.backgroundColor = mark.bgColor;
                    td.style.color = mark.color;
                    td.style.fontWeight = 'bold';
                    
                    // Добавляем подсказку
                    const tooltip = document.createElement('div');
                    tooltip.className = 'mark-tooltip';
                    tooltip.textContent = `${mark.name} (${hours}ч)`;
                    td.appendChild(tooltip);
                } else if (hours > 0) {
                    td.textContent = Number.isInteger(hours) ? hours : hours.toFixed(1);
                    td.style.color = '#1f2937';
                    td.style.fontWeight = '500';
                }
                
                // Подсветка сегодняшнего дня
                const isToday = 
                    this.data.currentYear === today.getFullYear() &&
                    this.data.currentMonth === today.getMonth() &&
                    day === today.getDate();
                
                if (isToday) {
                    td.classList.add('today');
                }
                
                // Выходные
                const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
                if (dayOfWeek === 0 || dayOfWeek === 6) {
                    td.classList.add('weekend');
                }
                
                // Данные для графика
                chartData.push({
                    day: day,
                    hours: hours,
                    hasData: hours > 0
                });
                
                // Обработчик клика
                td.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    this.showMarkModal(employee.id, day);
                });
                
                tr.appendChild(td);
            }
            
            // Мини-график - ИСПРАВЛЕННЫЙ
            const tdChart = document.createElement('td');
            tdChart.className = 'chart-cell';
            
            const chart = document.createElement('div');
            chart.className = 'mini-chart';
            
            // Вычисляем средние часы для отображения в ячейке
            const averageHours = daysWithData > 0 ? (totalHours / daysWithData).toFixed(1) : '0';
            const averageSpan = document.createElement('div');
            averageSpan.className = 'chart-average';
            averageSpan.textContent = averageHours;
            averageSpan.title = `Среднее: ${averageHours}ч/день`;
            averageSpan.style.cssText = `
                position: absolute;
                top: 2px;
                left: 2px;
                font-size: 0.7rem;
                color: var(--color-gray-600);
                font-weight: 600;
                background: rgba(255, 255, 255, 0.8);
                padding: 1px 3px;
                border-radius: 2px;
                z-index: 1;
            `;
            chart.appendChild(averageSpan);
            
            // Фильтруем данные для графика (только дни с данными)
            const daysWithHours = chartData.filter(item => item.hours > 0);
            
            if (daysWithHours.length > 0) {
                const maxHours = Math.max(...daysWithHours.map(item => item.hours), 1);
                
                chartData.forEach(item => {
                    const barContainer = document.createElement('div');
                    barContainer.className = 'bar-container';
                    barContainer.style.cssText = `
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: flex-end;
                        height: 100%;
                        position: relative;
                    `;
                    
                    if (item.hasData) {
                        const barHeight = (item.hours / maxHours * 25);
                        const bar = document.createElement('div');
                        bar.className = 'chart-bar';
                        bar.style.height = barHeight + 'px';
                        bar.title = `${item.day} день: ${item.hours}ч`;
                        
                        // Градиент в зависимости от количества часов
                        if (item.hours >= 8) {
                            bar.style.background = 'linear-gradient(to top, #059669, #10b981)';
                        } else if (item.hours >= 4) {
                            bar.style.background = 'linear-gradient(to top, #3b82f6, #60a5fa)';
                        } else {
                            bar.style.background = 'linear-gradient(to top, #f59e0b, #fbbf24)';
                        }
                        
                        barContainer.appendChild(bar);
                        
                        // Добавляем подсказку дня
                        const dayLabel = document.createElement('div');
                        dayLabel.className = 'bar-day-label';
                        dayLabel.textContent = item.day;
                        dayLabel.style.cssText = `
                            font-size: 0.6rem;
                            color: var(--color-gray-500);
                            margin-top: 2px;
                        `;
                        barContainer.appendChild(dayLabel);
                    } else {
                        // Для дней без данных - тонкая линия
                        const emptyBar = document.createElement('div');
                        emptyBar.className = 'chart-bar-empty';
                        emptyBar.style.cssText = `
                            height: 1px;
                            width: 100%;
                            background-color: var(--color-gray-300);
                            opacity: 0.3;
                        `;
                        barContainer.appendChild(emptyBar);
                    }
                    
                    chart.appendChild(barContainer);
                });
            } else {
                // Если нет данных, показываем сообщение
                const noData = document.createElement('div');
                noData.className = 'no-chart-data';
                noData.textContent = 'нет данных';
                noData.style.cssText = `
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    width: 100%;
                    font-size: 0.75rem;
                    color: var(--color-gray-500);
                    font-style: italic;
                `;
                chart.appendChild(noData);
            }
            
            tdChart.appendChild(chart);
            tr.appendChild(tdChart);
            
            // Подсветка выбранных строк
            if (this.data.selectedEmployees.has(employee.id)) {
                tr.classList.add('selected');
            }
            
            tbody.appendChild(tr);
        });
        
        document.getElementById('total-employees').textContent = visibleCount;
    },
    
    // Привязка обработчиков к ячейкам
    attachCellEventListeners: function() {
        document.querySelectorAll('.mark-cell').forEach(cell => {
            cell.addEventListener('mouseenter', function() {
                const day = this.dataset.day;
                const cellsInColumn = document.querySelectorAll(`.mark-cell[data-day="${day}"]`);
                cellsInColumn.forEach(c => {
                    c.classList.add('highlight-column');
                });
            });
            
            cell.addEventListener('mouseleave', function() {
                const day = this.dataset.day;
                const cellsInColumn = document.querySelectorAll(`.mark-cell[data-day="${day}"]`);
                cellsInColumn.forEach(c => {
                    c.classList.remove('highlight-column');
                });
            });
        });
    },
    
    updateAnalytics: function() {
    const monthKey = this.getMonthKey();
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    // Подсчет только для видимых сотрудников
    const visibleEmployees = this.data.employees.filter(e => !e.hidden);
    if (visibleEmployees.length === 0) {
        this.resetAnalytics();
        return;
    }
    
    let totalHoursAll = 0;
    let totalWorkDaysAll = 0;
    let presentDaysAll = 0;
    let expectedWorkDaysAll = 0;
    let absentCount = 0;
    let overtimeTotal = 0;
    let activeEmployees = 0;
    
    // Определяем рабочие дни в месяце (исключаем выходные)
    const workDaysInMonth = this.calculateWorkDaysInMonth();
    const daysPassed = Math.min(this.data.daysInMonth, 
        (this.data.currentYear === currentYear && this.data.currentMonth === currentMonth) 
            ? currentDay 
            : this.data.daysInMonth);
    
    const workDaysPassed = this.calculateWorkDaysPassed(daysPassed);
    
    visibleEmployees.forEach(employee => {
        if (!employee.hours || !employee.hours[monthKey]) {
            // Сотрудник без данных за месяц
            absentCount += workDaysPassed;
            return;
        }
        
        let employeeHours = 0;
        let employeeWorkDays = 0;
        let employeePresentDays = 0;
        
        for (let day = 1; day <= daysPassed; day++) {
            const dayData = employee.hours[monthKey][day] || { mark: '', hours: 0 };
            const hours = dayData.hours || 0;
            const mark = dayData.mark || '';
            
            const isWeekend = this.isWeekend(day);
            
            if (!isWeekend) { // Только рабочие дни
                if (hours > 0) {
                    employeeHours += hours;
                    employeeWorkDays++;
                    employeePresentDays++;
                    
                    // Считаем переработку (больше 8 часов)
                    if (hours > 8) {
                        overtimeTotal += (hours - 8);
                    }
                } else {
                    // Рабочий день, но сотрудник не работал
                    absentCount++;
                }
            } else if (hours > 0) {
                // Работа в выходной день
                employeeHours += hours;
                overtimeTotal += hours; // Вся работа в выходной - переработка
            }
        }
        
        // Добавляем в общие расчеты
        totalHoursAll += employeeHours;
        totalWorkDaysAll += employeeWorkDays;
        presentDaysAll += employeePresentDays;
        expectedWorkDaysAll += workDaysPassed;
        
        // Активный сотрудник - работал хотя бы в один день
        if (employeePresentDays > 0) {
            activeEmployees++;
        }
    });
    
    // Рассчитываем показатели
    // 1. Средние часы/день (только по дням, когда сотрудники работали)
    const avgHours = totalWorkDaysAll > 0 
        ? (totalHoursAll / totalWorkDaysAll).toFixed(1) 
        : '0';
    
    // 2. Посещаемость: процент отработанных дней от рабочих дней
    const attendanceRate = expectedWorkDaysAll > 0 
        ? Math.round((presentDaysAll / expectedWorkDaysAll) * 100) 
        : 0;
    
    // 3. Пропуски: суммарно все рабочие дни, которые сотрудники не отработали
    // (уже посчитано в цикле)
    
    // Обновляем панель
    document.getElementById('avg-hours').textContent = avgHours;
    document.getElementById('attendance-rate').textContent = attendanceRate + '%';
    document.getElementById('absent-count').textContent = absentCount;
    document.getElementById('overtime-hours').textContent = overtimeTotal.toFixed(1);
    document.getElementById('active-employees').textContent = activeEmployees + '/' + visibleEmployees.length;
},
    
    // Получение ключа месяца
    getMonthKey: function() {
        return `${this.data.currentYear}-${this.data.currentMonth}`;
    },
    
    // Модальное окно отметок
    showMarkModal: function(employeeId, day) {
        const employee = this.data.employees.find(emp => emp.id == employeeId);
        if (!employee) return;
        
        document.getElementById('mark-employee-name').textContent = employee.fullName;
        document.getElementById('mark-day').value = `${day} (${this.getDayName(day)})`;
        
        // Генерация кнопок отметок
        const container = document.getElementById('marks-container');
        container.innerHTML = '';
        
        // Получаем текущие данные
        const monthKey = this.getMonthKey();
        const currentData = employee.hours[monthKey] && employee.hours[monthKey][day] 
            ? employee.hours[monthKey][day] 
            : { mark: '', hours: 0 };
        
        Object.values(this.marks).forEach(mark => {
            const button = document.createElement('button');
            button.className = 'mark-option';
            button.innerHTML = `
                <span class="mark-code">${mark.code}</span>
                <span class="mark-name">${mark.name}</span>
                <small>${mark.hours}ч</small>
            `;
            
            // Проверка текущей отметки
            if (currentData.mark === mark.code) {
                button.classList.add('active');
            }
            
            button.addEventListener('click', () => {
                this.applyMark(employeeId, day, mark.code, mark.hours);
                this.closeAllModals();
            });
            
            container.appendChild(button);
        });
        
        // Настройка кастомных часов
        const customInput = document.getElementById('custom-hours');
        customInput.value = currentData.hours || '';
        
        // Очищаем старые обработчики
        const oldApplyBtn = document.getElementById('apply-custom');
        const newApplyBtn = oldApplyBtn.cloneNode(true);
        oldApplyBtn.parentNode.replaceChild(newApplyBtn, oldApplyBtn);
        
        const oldClearBtn = document.getElementById('clear-mark');
        const newClearBtn = oldClearBtn.cloneNode(true);
        oldClearBtn.parentNode.replaceChild(newClearBtn, oldClearBtn);
        
        // Новые обработчики
        newApplyBtn.addEventListener('click', () => {
            const hours = parseFloat(customInput.value) || 0;
            this.applyMark(employeeId, day, '', hours);
            this.closeAllModals();
        });
        
        newClearBtn.addEventListener('click', () => {
            this.applyMark(employeeId, day, '', 0);
            this.closeAllModals();
        });
        
        this.showModal('mark-modal');
    },
    
    // Применение отметки - С ИСТОРИЕЙ
    applyMark: function(employeeId, day, markCode, hours) {
        // Сохраняем в историю перед изменением
        this.saveToHistory('Изменение отметки');
        
        const employee = this.data.employees.find(emp => emp.id == employeeId);
        if (!employee) return;
        
        const monthKey = this.getMonthKey();
        if (!employee.hours) employee.hours = {};
        if (!employee.hours[monthKey]) {
            employee.hours[monthKey] = {};
            for (let d = 1; d <= this.data.daysInMonth; d++) {
                employee.hours[monthKey][d] = {
                    mark: '',
                    hours: 0,
                    createdAt: new Date().toISOString()
                };
            }
        }
        
        employee.hours[monthKey][day] = {
            mark: markCode,
            hours: hours,
            updatedAt: new Date().toISOString()
        };
        
        this.updateEmployeeRow(employeeId);
        this.updateAnalytics();
        this.markDataChanged();
        this.showNotification('Отметка сохранена', 'success');
    },
    
    // Обновление строки сотрудника - ИСПРАВЛЕННЫЙ (с фиксом для графиков)
    updateEmployeeRow: function(employeeId) {
        const row = document.querySelector(`tr[data-employee-id="${employeeId}"]`);
        if (!row) return;
        
        const employee = this.data.employees.find(emp => emp.id == employeeId);
        if (!employee) return;
        
        const monthKey = this.getMonthKey();
        const today = new Date();
        let chartData = [];
        let totalHours = 0;
        let daysWithData = 0;
        
        // Убедимся, что данные для месяца существуют
        if (!employee.hours[monthKey]) {
            employee.hours[monthKey] = {};
            for (let d = 1; d <= this.data.daysInMonth; d++) {
                employee.hours[monthKey][d] = {
                    mark: '',
                    hours: 0,
                    createdAt: new Date().toISOString()
                };
            }
        }
        
        // Обновляем ячейки дней
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            const cell = row.querySelector(`td[data-day="${day}"]`);
            if (!cell) continue;
            
            // Получаем данные
            const dayData = employee.hours[monthKey][day] || { mark: '', hours: 0 };
            const markCode = dayData.mark || '';
            const hours = dayData.hours || 0;
            
            // Добавляем в общие расчеты
            totalHours += hours;
            if (hours > 0) {
                daysWithData++;
            }
            
            // Очищаем ячейку
            cell.textContent = '';
            cell.style.backgroundColor = '';
            cell.style.color = '';
            cell.style.fontWeight = '';
            
            // Удаляем старые подсказки
            const oldTooltip = cell.querySelector('.mark-tooltip');
            if (oldTooltip) oldTooltip.remove();
            
            // Заполняем новыми данными
            if (markCode && this.marks[markCode]) {
                const mark = this.marks[markCode];
                cell.textContent = markCode;
                cell.style.backgroundColor = mark.bgColor;
                cell.style.color = mark.color;
                cell.style.fontWeight = 'bold';
                
                // Новая подсказка
                const tooltip = document.createElement('div');
                tooltip.className = 'mark-tooltip';
                tooltip.textContent = `${mark.name} (${hours}ч)`;
                cell.appendChild(tooltip);
            } else if (hours > 0) {
                cell.textContent = Number.isInteger(hours) ? hours : hours.toFixed(1);
                cell.style.color = '#1f2937';
                cell.style.fontWeight = '500';
            }
            
            // Обновляем классы
            cell.classList.remove('today', 'weekend');
            
            const isToday = 
                this.data.currentYear === today.getFullYear() &&
                this.data.currentMonth === today.getMonth() &&
                day === today.getDate();
            
            if (isToday) {
                cell.classList.add('today');
            }
            
            const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                cell.classList.add('weekend');
            }
            
            chartData.push({
                day: day,
                hours: hours,
                hasData: hours > 0
            });
        }
        
        // Обновляем мини-график - ИСПРАВЛЕННЫЙ
        const chartCell = row.querySelector('.chart-cell');
        if (chartCell) {
            chartCell.innerHTML = '';
            
            const chart = document.createElement('div');
            chart.className = 'mini-chart';
            
            // Вычисляем средние часы для отображения в ячейке
            const averageHours = daysWithData > 0 ? (totalHours / daysWithData).toFixed(1) : '0';
            const averageSpan = document.createElement('div');
            averageSpan.className = 'chart-average';
            averageSpan.textContent = averageHours;
            averageSpan.title = `Среднее: ${averageHours}ч/день`;
            averageSpan.style.cssText = `
                position: absolute;
                top: 2px;
                left: 2px;
                font-size: 0.7rem;
                color: var(--color-gray-600);
                font-weight: 600;
                background: rgba(255, 255, 255, 0.8);
                padding: 1px 3px;
                border-radius: 2px;
                z-index: 1;
            `;
            chart.appendChild(averageSpan);
            
            // Фильтруем данные для графика (только дни с данными)
            const daysWithHours = chartData.filter(item => item.hours > 0);
            
            if (daysWithHours.length > 0) {
                const maxHours = Math.max(...daysWithHours.map(item => item.hours), 1);
                
                chartData.forEach(item => {
                    const barContainer = document.createElement('div');
                    barContainer.className = 'bar-container';
                    barContainer.style.cssText = `
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: flex-end;
                        height: 100%;
                        position: relative;
                    `;
                    
                    if (item.hasData) {
                        const barHeight = (item.hours / maxHours * 25);
                        const bar = document.createElement('div');
                        bar.className = 'chart-bar';
                        bar.style.height = barHeight + 'px';
                        bar.title = `${item.day} день: ${item.hours}ч`;
                        
                        // Градиент в зависимости от количества часов
                        if (item.hours >= 8) {
                            bar.style.background = 'linear-gradient(to top, #059669, #10b981)';
                        } else if (item.hours >= 4) {
                            bar.style.background = 'linear-gradient(to top, #3b82f6, #60a5fa)';
                        } else {
                            bar.style.background = 'linear-gradient(to top, #f59e0b, #fbbf24)';
                        }
                        
                        barContainer.appendChild(bar);
                        
                        // Добавляем подсказку дня
                        const dayLabel = document.createElement('div');
                        dayLabel.className = 'bar-day-label';
                        dayLabel.textContent = item.day;
                        dayLabel.style.cssText = `
                            font-size: 0.6rem;
                            color: var(--color-gray-500);
                            margin-top: 2px;
                        `;
                        barContainer.appendChild(dayLabel);
                    } else {
                        // Для дней без данных - тонкая линия
                        const emptyBar = document.createElement('div');
                        emptyBar.className = 'chart-bar-empty';
                        emptyBar.style.cssText = `
                            height: 1px;
                            width: 100%;
                            background-color: var(--color-gray-300);
                            opacity: 0.3;
                        `;
                        barContainer.appendChild(emptyBar);
                    }
                    
                    chart.appendChild(barContainer);
                });
            } else {
                // Если нет данных, показываем сообщение
                const noData = document.createElement('div');
                noData.className = 'no-chart-data';
                noData.textContent = 'нет данных';
                noData.style.cssText = `
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    width: 100%;
                    font-size: 0.75rem;
                    color: var(--color-gray-500);
                    font-style: italic;
                `;
                chart.appendChild(noData);
            }
            
            chartCell.appendChild(chart);
        }
    },
    
    // Получение названия дня недели
    getDayName: function(day) {
        const days = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
        const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
        return days[dayOfWeek];
    },
    
    // Навигация по месяцам - ИСПРАВЛЕННЫЙ
    prevMonth: function() {
        this.saveToHistory('Переход к предыдущему месяцу');
        
        this.data.currentMonth--;
        if (this.data.currentMonth < 0) {
            this.data.currentMonth = 11;
            this.data.currentYear--;
        }
        
        this.data.daysInMonth = new Date(this.data.currentYear, this.data.currentMonth + 1, 0).getDate();
        
        // Инициализируем данные для нового месяца
        this.initializeMonthData();
        
        this.generateTable();
        this.updateAnalytics();
        this.updateUI();
        this.showNotification('Переход к предыдущему месяцу', 'info');
    },
    
    nextMonth: function() {
        this.saveToHistory('Переход к следующему месяцу');
        
        this.data.currentMonth++;
        if (this.data.currentMonth > 11) {
            this.data.currentMonth = 0;
            this.data.currentYear++;
        }
        
        this.data.daysInMonth = new Date(this.data.currentYear, this.data.currentMonth + 1, 0).getDate();
        
        // Инициализируем данные для нового месяца
        this.initializeMonthData();
        
        this.generateTable();
        this.updateAnalytics();
        this.updateUI();
        this.showNotification('Переход к следующему месяцу', 'info');
    },
    
    goToCurrentMonth: function() {
        this.saveToHistory('Переход к текущему месяцу');
        
        const now = new Date();
        this.data.currentMonth = now.getMonth();
        this.data.currentYear = now.getFullYear();
        this.data.daysInMonth = new Date(this.data.currentYear, this.data.currentMonth + 1, 0).getDate();
        
        // Инициализируем данные для текущего месяца
        this.initializeMonthData();
        
        this.generateTable();
        this.updateAnalytics();
        this.updateUI();
        this.showNotification('Перешли к текущему месяцу', 'success');
    },
    
    // Обновление заголовка месяца
    updateMonthHeader: function() {
        const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
                           'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
        const currentMonthName = monthNames[this.data.currentMonth];
        document.getElementById('current-month').textContent = `${currentMonthName} ${this.data.currentYear}`;
    },
    
    // Шаблоны заполнения
    showTemplatesModal: function() {
        this.showModal('templates-modal');
        
        // Установка диапазона по умолчанию
        document.getElementById('template-start').value = 1;
        document.getElementById('template-end').value = this.data.daysInMonth;
        
        // Обработчики для шаблонов
        document.querySelectorAll('.apply-template').forEach(button => {
            button.addEventListener('click', (e) => {
                const template = e.target.closest('.template-card').dataset.template;
                this.applyTemplate(template);
            });
        });
    },
    
    applyTemplate: function(templateName) {
        const startDay = parseInt(document.getElementById('template-start').value) || 1;
        const endDay = parseInt(document.getElementById('template-end').value) || this.data.daysInMonth;
        const target = document.querySelector('input[name="target"]:checked').value;
        
        // Сохраняем в историю перед применением шаблона
        this.saveToHistory(`Применение шаблона ${templateName}`);
        
        let employeesToApply = [];
        
        if (target === 'selected') {
            employeesToApply = Array.from(this.data.selectedEmployees)
                .map(id => this.data.employees.find(emp => emp.id == id))
                .filter(Boolean);
        } else if (target === 'all') {
            employeesToApply = this.data.employees;
        } else {
            employeesToApply = this.data.employees;
        }
        
        if (employeesToApply.length === 0) {
            this.showNotification('Выберите сотрудников для применения шаблона', 'warning');
            return;
        }
        
        switch(templateName) {
            case 'standard':
                this.applyStandardTemplate(employeesToApply, startDay, endDay);
                break;
            case 'shift':
                this.applyShiftTemplate(employeesToApply, startDay, endDay);
                break;
            case 'copy':
                this.applyCopyTemplate(employeesToApply);
                break;
            case 'vacation':
                this.applyVacationTemplate(employeesToApply, startDay, endDay);
                break;
        }
        
        this.closeAllModals();
        this.showNotification(`Шаблон применен к ${employeesToApply.length} сотрудникам`, 'success');
    },
    
    applyStandardTemplate: function(employees, startDay, endDay) {
        const monthKey = this.getMonthKey();
        const today = new Date();
        const currentDay = today.getDate();
        
        employees.forEach(employee => {
            if (!employee.hours) employee.hours = {};
            if (!employee.hours[monthKey]) {
                employee.hours[monthKey] = {};
                for (let d = 1; d <= this.data.daysInMonth; d++) {
                    employee.hours[monthKey][d] = {
                        mark: '',
                        hours: 0,
                        createdAt: new Date().toISOString()
                    };
                }
            }
            
            for (let day = startDay; day <= endDay; day++) {
                // Только для прошедших дней
                if (this.data.currentYear === today.getFullYear() &&
                    this.data.currentMonth === today.getMonth() &&
                    day <= currentDay) {
                    
                    const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
                    
                    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
                        // Рабочие дни - 8 часов
                        employee.hours[monthKey][day] = {
                            mark: 'Я',
                            hours: 8,
                            appliedByTemplate: 'standard',
                            updatedAt: new Date().toISOString()
                        };
                    } else {
                        // Выходные - 0 часов
                        employee.hours[monthKey][day] = {
                            mark: 'В',
                            hours: 0,
                            appliedByTemplate: 'standard',
                            updatedAt: new Date().toISOString()
                        };
                    }
                }
            }
            
            this.updateEmployeeRow(employee.id);
        });
        
        this.markDataChanged();
        this.updateAnalytics();
    },
    
    applyShiftTemplate: function(employees, startDay, endDay) {
        const monthKey = this.getMonthKey();
        const today = new Date();
        const currentDay = today.getDate();
        
        employees.forEach(employee => {
            if (!employee.hours) employee.hours = {};
            if (!employee.hours[monthKey]) {
                employee.hours[monthKey] = {};
                for (let d = 1; d <= this.data.daysInMonth; d++) {
                    employee.hours[monthKey][d] = {
                        mark: '',
                        hours: 0,
                        createdAt: new Date().toISOString()
                    };
                }
            }
            
            let shift = 0; // 0 - день, 1 - ночь, 2 - отсыпной, 3 - выходной
            
            for (let day = startDay; day <= endDay; day++) {
                if (this.data.currentYear === today.getFullYear() &&
                    this.data.currentMonth === today.getMonth() &&
                    day <= currentDay) {
                    
                    switch(shift) {
                        case 0: // День
                            employee.hours[monthKey][day] = {
                                mark: 'Я',
                                hours: 12,
                                appliedByTemplate: 'shift',
                                updatedAt: new Date().toISOString()
                            };
                            break;
                        case 1: // Ночь
                            employee.hours[monthKey][day] = {
                                mark: 'Я',
                                hours: 12,
                                appliedByTemplate: 'shift',
                                updatedAt: new Date().toISOString()
                            };
                            break;
                        case 2: // Отсыпной
                            employee.hours[monthKey][day] = {
                                mark: 'В',
                                hours: 0,
                                appliedByTemplate: 'shift',
                                updatedAt: new Date().toISOString()
                            };
                            break;
                        case 3: // Выходной
                            employee.hours[monthKey][day] = {
                                mark: 'В',
                                hours: 0,
                                appliedByTemplate: 'shift',
                                updatedAt: new Date().toISOString()
                            };
                            break;
                    }
                    
                    shift = (shift + 1) % 4;
                }
            }
            
            this.updateEmployeeRow(employee.id);
        });
        
        this.markDataChanged();
        this.updateAnalytics();
    },
    
    applyCopyTemplate: function(employees) {
        // Копирование данных из предыдущего месяца
        const prevMonth = this.data.currentMonth === 0 ? 11 : this.data.currentMonth - 1;
        const prevYear = this.data.currentMonth === 0 ? this.data.currentYear - 1 : this.data.currentYear;
        const prevMonthKey = `${prevYear}-${prevMonth}`;
        const monthKey = this.getMonthKey();
        
        employees.forEach(employee => {
            if (!employee.hours) employee.hours = {};
            if (!employee.hours[monthKey]) {
                employee.hours[monthKey] = {};
                for (let d = 1; d <= this.data.daysInMonth; d++) {
                    employee.hours[monthKey][d] = {
                        mark: '',
                        hours: 0,
                        createdAt: new Date().toISOString()
                    };
                }
            }
            
            if (employee.hours[prevMonthKey]) {
                const prevMonthDays = Object.keys(employee.hours[prevMonthKey]).length;
                
                for (let day = 1; day <= Math.min(this.data.daysInMonth, prevMonthDays); day++) {
                    if (employee.hours[prevMonthKey][day]) {
                        employee.hours[monthKey][day] = { 
                            ...employee.hours[prevMonthKey][day],
                            updatedAt: new Date().toISOString()
                        };
                    }
                }
            }
            
            this.updateEmployeeRow(employee.id);
        });
        
        this.markDataChanged();
        this.updateAnalytics();
    },
    
    applyVacationTemplate: function(employees, startDay, endDay) {
        const monthKey = this.getMonthKey();
        const today = new Date();
        const currentDay = today.getDate();
        
        employees.forEach(employee => {
            if (!employee.hours) employee.hours = {};
            if (!employee.hours[monthKey]) {
                employee.hours[monthKey] = {};
                for (let d = 1; d <= this.data.daysInMonth; d++) {
                    employee.hours[monthKey][d] = {
                        mark: '',
                        hours: 0,
                        createdAt: new Date().toISOString()
                    };
                }
            }
            
            for (let day = startDay; day <= endDay; day++) {
                if (this.data.currentYear === today.getFullYear() &&
                    this.data.currentMonth === today.getMonth() &&
                    day <= currentDay) {
                    
                    employee.hours[monthKey][day] = {
                        mark: 'ОТ',
                        hours: 8,
                        appliedByTemplate: 'vacation',
                        updatedAt: new Date().toISOString()
                    };
                }
            }
            
            this.updateEmployeeRow(employee.id);
        });
        
        this.markDataChanged();
        this.updateAnalytics();
    },
    
    // Групповые операции
    showGroupOperationsModal: function() {
        const count = this.data.selectedEmployees.size;
        document.getElementById('group-selected-count').textContent = count;
        
        if (count === 0) {
            this.showNotification('Выберите сотрудников для групповых операций', 'warning');
            return;
        }
        
        this.showModal('group-modal');
        
        // Обработчики для групповых операций
        document.querySelectorAll('.operation-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.btn-small')) {
                    const operation = card.dataset.operation;
                    this.toggleGroupOperationForm(card, operation);
                }
            });
        });
        
        document.querySelectorAll('.apply-group').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const operationCard = e.target.closest('.operation-card');
                const operation = operationCard.dataset.operation;
                this.applyGroupOperation(operation, operationCard);
            });
        });
    },
    
    // Переключение формы групповой операции
    toggleGroupOperationForm: function(card, operation) {
        // Скрываем все формы
        document.querySelectorAll('.operation-form').forEach(form => {
            form.style.display = 'none';
        });
        
        // Снимаем выделение со всех карточек
        document.querySelectorAll('.operation-card').forEach(c => {
            c.classList.remove('active');
        });
        
        // Показываем нужную форму и выделяем карточку
        const form = card.querySelector('.operation-form');
        if (form) {
            form.style.display = 'flex';
            card.classList.add('active');
        }
    },
    
    // Применение групповой операции - С ИСТОРИЕЙ
    applyGroupOperation: function(operation, operationCard) {
        // Сохраняем в историю перед групповой операцией
        this.saveToHistory(`Групповая операция: ${operation}`);
        
        const selectedEmployees = Array.from(this.data.selectedEmployees)
            .map(id => this.data.employees.find(emp => emp.id == id))
            .filter(Boolean);
        
        if (selectedEmployees.length === 0) {
            this.showNotification('Нет выбранных сотрудников', 'warning');
            return;
        }
        
        const monthKey = this.getMonthKey();
        const today = new Date();
        const currentDay = today.getDate();
        
        switch(operation) {
            case 'set-hours':
                const hours = parseFloat(operationCard.querySelector('.group-hours').value) || 0;
                if (hours < 0 || hours > 24) {
                    this.showNotification('Часы должны быть от 0 до 24', 'error');
                    return;
                }
                
                selectedEmployees.forEach(employee => {
                    if (!employee.hours) employee.hours = {};
                    if (!employee.hours[monthKey]) {
                        employee.hours[monthKey] = {};
                        for (let d = 1; d <= this.data.daysInMonth; d++) {
                            employee.hours[monthKey][d] = {
                                mark: '',
                                hours: 0,
                                createdAt: new Date().toISOString()
                            };
                        }
                    }
                    
                    for (let day = 1; day <= this.data.daysInMonth; day++) {
                        if (this.data.currentYear === today.getFullYear() &&
                            this.data.currentMonth === today.getMonth() &&
                            day <= currentDay) {
                            
                            employee.hours[monthKey][day] = {
                                mark: hours > 0 ? 'Я' : '',
                                hours: hours,
                                groupOperation: true,
                                updatedAt: new Date().toISOString()
                            };
                        }
                    }
                    
                    this.updateEmployeeRow(employee.id);
                });
                this.showNotification(`Часы установлены для ${selectedEmployees.length} сотрудников`, 'success');
                break;
                
            case 'set-mark':
                const markCode = operationCard.querySelector('.group-mark').value;
                const mark = this.marks[markCode];
                
                if (!mark) {
                    this.showNotification('Некорректная отметка', 'error');
                    return;
                }
                
                selectedEmployees.forEach(employee => {
                    if (!employee.hours) employee.hours = {};
                    if (!employee.hours[monthKey]) {
                        employee.hours[monthKey] = {};
                        for (let d = 1; d <= this.data.daysInMonth; d++) {
                            employee.hours[monthKey][d] = {
                                mark: '',
                                hours: 0,
                                createdAt: new Date().toISOString()
                            };
                        }
                    }
                    
                    for (let day = 1; day <= this.data.daysInMonth; day++) {
                        if (this.data.currentYear === today.getFullYear() &&
                            this.data.currentMonth === today.getMonth() &&
                            day <= currentDay) {
                            
                            employee.hours[monthKey][day] = {
                                mark: markCode,
                                hours: mark.hours,
                                groupOperation: true,
                                updatedAt: new Date().toISOString()
                            };
                        }
                    }
                    
                    this.updateEmployeeRow(employee.id);
                });
                this.showNotification(`Отметка установлена для ${selectedEmployees.length} сотрудников`, 'success');
                break;
        }
        
        this.markDataChanged();
        this.updateAnalytics();
        this.closeAllModals();
    },
    
    // Выбор сотрудников
    toggleEmployeeSelection: function(employeeId, checked) {
        if (checked) {
            this.data.selectedEmployees.add(employeeId);
            const row = document.querySelector(`[data-employee-id="${employeeId}"]`);
            if (row) row.classList.add('selected');
        } else {
            this.data.selectedEmployees.delete(employeeId);
            const row = document.querySelector(`[data-employee-id="${employeeId}"]`);
            if (row) row.classList.remove('selected');
        }
        
        this.updateSelectionUI();
    },
    
    toggleSelectAll: function(checked) {
        const checkboxes = document.querySelectorAll('.employee-checkbox');
        this.data.selectedEmployees.clear();
        
        checkboxes.forEach(checkbox => {
            const employeeId = parseInt(checkbox.dataset.employeeId);
            const row = document.querySelector(`[data-employee-id="${employeeId}"]`);
            
            if (row && row.style.display !== 'none') {
                checkbox.checked = checked;
                
                if (checked) {
                    this.data.selectedEmployees.add(employeeId);
                    row.classList.add('selected');
                } else {
                    row.classList.remove('selected');
                }
            }
        });
        
        this.updateSelectionUI();
    },
    
    updateSelectionUI: function() {
        const count = this.data.selectedEmployees.size;
        document.getElementById('selected-count').textContent = count;
        document.getElementById('edit-employee').disabled = count !== 1;
        document.getElementById('delete-employee').disabled = count === 0;
        
        // Обновляем чекбокс "Выбрать все"
        const visibleRows = document.querySelectorAll('#employees-tbody tr:not([style*="display: none"])');
        const selectedVisibleRows = Array.from(visibleRows).filter(row => 
            this.data.selectedEmployees.has(parseInt(row.dataset.employeeId)));
        
        const selectAllCheckbox = document.getElementById('select-all');
        if (visibleRows.length > 0) {
            selectAllCheckbox.checked = selectedVisibleRows.length === visibleRows.length;
            selectAllCheckbox.indeterminate = selectedVisibleRows.length > 0 && selectedVisibleRows.length < visibleRows.length;
        } else {
            selectAllCheckbox.checked = false;
            selectAllCheckbox.indeterminate = false;
        }
    },
    
    // Фильтрация сотрудников - УЛУЧШЕННЫЙ
    filterEmployees: function(searchTerm) {
        const term = searchTerm.toLowerCase().trim();
        const searchTokens = term.split(/\s+/).filter(token => token.length > 1);
        
        let visibleCount = 0;
        
        this.data.employees.forEach(employee => {
            if (!term) {
                employee.hidden = false;
                visibleCount++;
                return;
            }
            
            const searchFields = [
                employee.fullName,
                employee.department,
                employee.position,
                employee.employeeId,
                employee.note || ''
            ].join(' ').toLowerCase();
            
            // Поиск по всем токенам
            if (searchTokens.length === 0) {
                // Если один символ - обычный поиск
                employee.hidden = !searchFields.includes(term);
            } else {
                // Если несколько слов - поиск по всем токенам
                employee.hidden = !searchTokens.every(token => 
                    searchFields.includes(token)
                );
            }
            
            if (!employee.hidden) visibleCount++;
        });
        
        this.generateEmployeesRows();
        this.updateSelectionUI();
        this.updateAnalytics();
        
        if (term && visibleCount === 0) {
            this.showNotification('Сотрудники не найдены', 'warning');
        }
    },
    
    // Работа с модальными окнами
   showModal: function(modalId) {
    document.getElementById(modalId).style.display = 'flex';
    document.getElementById(modalId).classList.add('active');
    
    // ФИКС СТИЛЕЙ КНОПОК ПРИ ОТКРЫТИИ МОДАЛКИ
    setTimeout(() => {
        const modal = document.getElementById(modalId);
        
        // Находим все кнопки в этой модалке
        const cancelBtns = modal.querySelectorAll('.close-modal');
        const deleteBtns = modal.querySelectorAll('.btn-danger');
        const primaryBtns = modal.querySelectorAll('.btn-primary');
        const secondaryBtns = modal.querySelectorAll('.btn-secondary');
        
        // Стили для кнопок "Отмена"/"Закрыть"
        cancelBtns.forEach(btn => {
            btn.classList.add('btn', 'btn-secondary');
            btn.style.cssText = `
                background: #6b7280 !important;
                color: white !important;
                border: none !important;
                padding: 10px 20px !important;
                border-radius: 6px !important;
                font-weight: 500 !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 8px !important;
                transition: all 0.2s ease !important;
                min-width: 100px !important;
                font-size: 0.95rem !important;
                margin: 0 5px !important;
            `;
        });
        
        // Стили для кнопок "Удалить"
        deleteBtns.forEach(btn => {
            btn.style.cssText = `
                background: #dc2626 !important;
                color: white !important;
                border: none !important;
                padding: 10px 20px !important;
                border-radius: 6px !important;
                font-weight: 500 !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 8px !important;
                transition: all 0.2s ease !important;
                min-width: 100px !important;
                font-size: 0.95rem !important;
                margin: 0 5px !important;
            `;
        });
        
        // Стили для кнопок "Сохранить"/"Применить"
        primaryBtns.forEach(btn => {
            btn.style.cssText = `
                background: #4f46e5 !important;
                color: white !important;
                border: none !important;
                padding: 10px 20px !important;
                border-radius: 6px !important;
                font-weight: 500 !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 8px !important;
                transition: all 0.2s ease !important;
                min-width: 100px !important;
                font-size: 0.95rem !important;
                margin: 0 5px !important;
            `;
        });
        
        // Стили для всех btn-secondary
        secondaryBtns.forEach(btn => {
            btn.style.cssText = `
                background: #6b7280 !important;
                color: white !important;
                border: none !important;
                padding: 10px 20px !important;
                border-radius: 6px !important;
                font-weight: 500 !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 8px !important;
                transition: all 0.2s ease !important;
                min-width: 100px !important;
                font-size: 0.95rem !important;
                margin: 0 5px !important;
            `;
        });
        
        console.log(`🎨 Исправлены стили кнопок в модалке ${modalId}`);
    }, 100);
},
    
    closeAllModals: function() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
            modal.classList.remove('active');
        });
    },
    
    // Сохранение в LocalStorage - ИСПРАВЛЕННЫЙ
    saveToLocalStorage: function() {
        try {
            const saveData = {
                employees: this.data.employees,
                lastSave: new Date().toISOString(),
                appVersion: '3.1',
                currentMonth: this.data.currentMonth,
                currentYear: this.data.currentYear
            };
            
            localStorage.setItem('timesheet_data', JSON.stringify(saveData));
            this.data.isDataChanged = false;
            this.data.lastSaveTime = new Date();
            
            this.updateSaveStatus();
            this.showNotification('Данные успешно сохранены', 'success');
            
            return true;
        } catch (error) {
            this.showNotification('Ошибка при сохранении данных', 'error');
            console.error('Save error:', error);
            return false;
        }
    },
    
    // Загрузка из LocalStorage - ИСПРАВЛЕННЫЙ
    loadFromLocalStorage: function() {
        try {
            const savedData = localStorage.getItem('timesheet_data');
            if (savedData) {
                const data = JSON.parse(savedData);
                
                if (data.employees && Array.isArray(data.employees)) {
                    // Проверяем версию данных
                    if (data.appVersion === '3.1' || data.appVersion === '3.0') {
                        // Новая версия - загружаем как есть
                        this.data.employees = data.employees;
                        this.data.lastSaveTime = new Date(data.lastSave);
                        
                        // Восстанавливаем месяц и год
                        if (data.currentMonth !== undefined && data.currentYear !== undefined) {
                            this.data.currentMonth = data.currentMonth;
                            this.data.currentYear = data.currentYear;
                            this.data.daysInMonth = new Date(
                                this.data.currentYear, 
                                this.data.currentMonth + 1, 
                                0
                            ).getDate();
                        }
                        
                        console.log(`✅ Данные загружены (${this.data.employees.length} сотрудников)`);
                    } else {
                        // Старая версия - игнорируем
                        this.data.employees = [];
                        console.log('⚠️ Обнаружены данные старой версии, игнорируем...');
                    }
                }
            } else {
                console.log('ℹ️ Данные не найдены, будет использована генерация');
            }
        } catch (error) {
            console.error('Load error:', error);
            this.data.employees = [];
        }
    },
    
    // Автосохранение
    startAutoSave: function() {
        setInterval(() => {
            if (this.data.isDataChanged) {
                this.saveToLocalStorage();
            }
        }, 30000); // 30 секунд
    },
    
    // Обновление статуса сохранения
    updateSaveStatus: function() {
        const statusElement = document.getElementById('save-status');
        if (this.data.isDataChanged) {
            statusElement.textContent = 'Не сохранено';
            statusElement.className = 'status-unsaved';
        } else {
            const now = new Date();
            const timeStr = now.toLocaleTimeString('ru-RU', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            statusElement.textContent = `Сохранено в ${timeStr}`;
            statusElement.className = 'status-saved';
        }
    },
    
    markDataChanged: function() {
        if (!this.data.isDataChanged) {
            this.data.isDataChanged = true;
            this.updateSaveStatus();
        }
    },
    
    // Система истории (undo/redo)
    saveToHistory: function(action) {
        // Сохраняем снимок состояния
        const snapshot = JSON.parse(JSON.stringify(this.data.employees));
        
        // Удаляем всё после текущего индекса (если делаем новое действие после отмены)
        this.data.history = this.data.history.slice(0, this.data.historyIndex + 1);
        
        this.data.history.push({
            action,
            data: snapshot,
            timestamp: new Date().toISOString()
        });
        
        // Ограничиваем размер истории
        if (this.data.history.length > this.data.maxHistorySize) {
            this.data.history.shift();
        }
        
        this.data.historyIndex = this.data.history.length - 1;
        
        console.log(`💾 История сохранена: ${action} (${this.data.history.length} записей)`);
    },
    
    undo: function() {
        if (this.data.historyIndex > 0) {
            this.data.historyIndex--;
            this.data.employees = JSON.parse(JSON.stringify(
                this.data.history[this.data.historyIndex].data
            ));
            this.generateEmployeesRows();
            this.updateAnalytics();
            this.markDataChanged();
            this.showNotification('Действие отменено', 'info');
        } else {
            this.showNotification('Нечего отменять', 'warning');
        }
    },
    
    redo: function() {
        if (this.data.historyIndex < this.data.history.length - 1) {
            this.data.historyIndex++;
            this.data.employees = JSON.parse(JSON.stringify(
                this.data.history[this.data.historyIndex].data
            ));
            this.generateEmployeesRows();
            this.updateAnalytics();
            this.markDataChanged();
            this.showNotification('Действие повторено', 'info');
        } else {
            this.showNotification('Нечего повторять', 'warning');
        }
    },
    
    // Обновление UI
    updateUI: function() {
        this.updateSelectionUI();
        this.updateSaveStatus();
        
        // Обновляем дату в футере
        const now = new Date();
        const dateStr = now.toLocaleDateString('ru-RU', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        document.getElementById('current-date').textContent = dateStr;
    },
    
    // Обновление текущего времени
    updateCurrentTime: function() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('ru-RU');
        
        let timeElement = document.getElementById('current-time');
        if (!timeElement) {
            timeElement = document.createElement('div');
            timeElement.id = 'current-time';
            timeElement.style.cssText = `
                position: fixed;
                bottom: 70px;
                right: 20px;
                background: #4f46e5;
                color: white;
                padding: 8px 12px;
                border-radius: var(--radius-md);
                font-size: 0.9rem;
                z-index: 1000;
                box-shadow: var(--shadow-md);
                border: 1px solid rgba(255, 255, 255, 0.2);
                font-family: 'SF Mono', 'Roboto Mono', Consolas, monospace;
            `;
            document.body.appendChild(timeElement);
        }
        
        timeElement.textContent = `🕒 ${timeStr}`;
        
        // Проверяем, не сменился ли день
        if (this.data.currentDate.getDate() !== now.getDate()) {
            this.data.currentDate = now;
            this.updateUI();
        }
    },
    
    // Уведомления
    showNotification: function(message, type = 'info') {
        // Удаляем старые уведомления
        document.querySelectorAll('.notification').forEach(notification => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        });
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icons = {
            success: '✓',
            error: '✗',
            info: 'ℹ',
            warning: '⚠'
        };
        
        notification.innerHTML = `
            <span style="margin-right: 8px; font-size: 1.2em;">${icons[type] || icons.info}</span>
            <span>${message}</span>
            <button class="close-notification" style="
                background: none;
                border: none;
                color: inherit;
                font-size: 1.5rem;
                cursor: pointer;
                padding: 0;
                margin-left: 10px;
                line-height: 1;
            ">&times;</button>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: var(--radius-md);
            color: white;
            font-weight: 500;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            box-shadow: var(--shadow-lg);
            display: flex;
            align-items: center;
            min-width: 300px;
            max-width: 500px;
        `;
        
        // Цвета в соответствии с CSS переменными
        const colors = {
            success: '#059669',
            error: '#dc2626',
            info: '#4f46e5',
            warning: '#d97706'
        };
        
        notification.style.backgroundColor = colors[type] || colors.info;
        
        document.body.appendChild(notification);
        
        // Обработчик закрытия
        notification.querySelector('.close-notification').addEventListener('click', () => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        });
        
        // Автоматическое закрытие
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }
        }, 3000);
    },
    
    // Переключение вида
    switchView: function(view) {
        const container = document.querySelector('.table-container');
        const defaultBtn = document.getElementById('view-default');
        const compactBtn = document.getElementById('view-compact');
        
        if (view === 'compact') {
            container.classList.add('compact-view');
            defaultBtn.classList.remove('active');
            compactBtn.classList.add('active');
            this.showNotification('Компактный вид включен', 'info');
        } else {
            container.classList.remove('compact-view');
            defaultBtn.classList.add('active');
            compactBtn.classList.remove('active');
            this.showNotification('Обычный вид включен', 'info');
        }
    },
    
    // Добавление/редактирование сотрудника - С ВАЛИДАЦИЕЙ
    showAddEmployeeModal: function() {
        document.getElementById('employee-modal-title').textContent = 'Добавление сотрудника';
        
        // Очищаем форму
        const form = document.querySelector('#employee-modal .modal-body');
        form.querySelectorAll('input, select, textarea').forEach(input => {
            input.value = '';
        });
        
        // Генерируем следующий табельный номер
        const maxId = this.data.employees.reduce((max, emp) => {
            const id = parseInt(emp.employeeId) || 0;
            return id > max ? id : max;
        }, 999);
        
        document.getElementById('employee-id').value = maxId + 1;
        document.getElementById('default-hours').value = 8;
        
        window.currentEditEmployeeId = null;
        this.showModal('employee-modal');
    },
    
    showEditEmployeeModal: function() {
        if (this.data.selectedEmployees.size !== 1) {
            this.showNotification('Выберите одного сотрудника для редактирования', 'warning');
            return;
        }
        
        const employeeId = Array.from(this.data.selectedEmployees)[0];
        const employee = this.data.employees.find(emp => emp.id == employeeId);
        
        if (employee) {
            document.getElementById('employee-modal-title').textContent = 'Редактирование сотрудника';
            document.getElementById('employee-fullname').value = employee.fullName;
            document.getElementById('employee-department').value = employee.department;
            document.getElementById('employee-position').value = employee.position;
            document.getElementById('employee-id').value = employee.employeeId;
            document.getElementById('employee-note').value = employee.note || '';
            document.getElementById('default-hours').value = employee.defaultHours || 8;
            
            window.currentEditEmployeeId = employeeId;
            this.showModal('employee-modal');
        }
    },
    
    // Валидация сотрудника
    validateEmployee: function(fullName, employeeId, defaultHours) {
        const errors = [];
        
        if (!fullName.trim()) {
            errors.push('Укажите ФИО сотрудника');
        } else if (fullName.split(' ').length < 2) {
            errors.push('Укажите полное ФИО (Иванов Иван Иванович)');
        }
        
        if (!employeeId.trim()) {
            errors.push('Укажите табельный номер');
        } else if (!/^\d{4,6}$/.test(employeeId)) {
            errors.push('Табельный номер должен содержать 4-6 цифр');
        }
        
        if (defaultHours < 0 || defaultHours > 24) {
            errors.push('Рабочий день должен быть от 0 до 24 часов');
        }
        
        return errors;
    },
    
    // Сохранение/редактирование сотрудника - С ИСТОРИЕЙ И ВАЛИДАЦИЕЙ
    saveEmployee: function() {
        const fullName = document.getElementById('employee-fullname').value.trim();
        const department = document.getElementById('employee-department').value;
        const position = document.getElementById('employee-position').value;
        const employeeId = document.getElementById('employee-id').value.trim();
        const note = document.getElementById('employee-note').value.trim();
        const defaultHours = parseFloat(document.getElementById('default-hours').value) || 8;
        
        // Валидация
        const validationErrors = this.validateEmployee(fullName, employeeId, defaultHours);
        if (validationErrors.length > 0) {
            validationErrors.forEach(error => this.showNotification(error, 'error'));
            return;
        }
        
        // Проверка уникальности табельного номера
        const existingEmployee = this.data.employees.find(emp => 
            emp.employeeId == employeeId && emp.id !== window.currentEditEmployeeId
        );
        
        if (existingEmployee) {
            this.showNotification('Табельный номер уже используется другим сотрудником', 'error');
            return;
        }
        
        // Сохраняем в историю перед изменением
        this.saveToHistory(window.currentEditEmployeeId ? 'Редактирование сотрудника' : 'Добавление сотрудника');
        
        if (window.currentEditEmployeeId) {
            // Редактирование существующего сотрудника
            const employeeIndex = this.data.employees.findIndex(emp => emp.id == window.currentEditEmployeeId);
            if (employeeIndex !== -1) {
                this.data.employees[employeeIndex] = {
                    ...this.data.employees[employeeIndex],
                    fullName,
                    department,
                    position,
                    employeeId,
                    note,
                    defaultHours,
                    updatedAt: new Date().toISOString()
                };
                
                this.showNotification('Данные сотрудника обновлены', 'success');
            }
        } else {
            // Добавление нового сотрудника
            const newEmployee = {
                id: Date.now(),
                fullName,
                department,
                position,
                employeeId,
                note,
                defaultHours,
                hours: {},
                createdAt: new Date().toISOString(),
                hidden: false
            };
            
            // Инициализация часов для текущего месяца
            const monthKey = this.getMonthKey();
            newEmployee.hours[monthKey] = {};
            for (let day = 1; day <= this.data.daysInMonth; day++) {
                newEmployee.hours[monthKey][day] = {
                    mark: '',
                    hours: 0,
                    createdAt: new Date().toISOString()
                };
            }
            
            this.data.employees.push(newEmployee);
            this.showNotification('Сотрудник добавлен', 'success');
        }
        
        // Сброс состояния редактирования
        window.currentEditEmployeeId = null;
        
        this.generateEmployeesRows();
        this.updateAnalytics();
        this.markDataChanged();
        this.closeAllModals();
    },
    
    // Удаление сотрудников - С ИСТОРИЕЙ
    showDeleteConfirmModal: function() {
        if (this.data.selectedEmployees.size === 0) {
            this.showNotification('Выберите хотя бы одного сотрудника для удаления', 'warning');
            return;
        }
        
        const count = this.data.selectedEmployees.size;
        const message = count === 1 ? 
            'Вы уверены, что хотите удалить выбранного сотрудника?' :
            `Вы уверены, что хотите удалить ${count} сотрудников?`;
        
        document.getElementById('confirm-message').textContent = message;
        this.showModal('confirm-modal');
    },
    
    deleteSelectedEmployees: function() {
        const count = this.data.selectedEmployees.size;
        
        if (count === 0) {
            this.showNotification('Нет выбранных сотрудников', 'warning');
            return;
        }
        
        // Сохраняем в историю перед удалением
        this.saveToHistory(`Удаление ${count} сотрудников`);
        
        // Фильтруем массив, оставляя только тех, кто НЕ выбран
        const employeesToDelete = this.data.employees.filter(emp => 
            this.data.selectedEmployees.has(emp.id)
        );
        
        this.data.employees = this.data.employees.filter(emp => 
            !this.data.selectedEmployees.has(emp.id)
        );
        
        // Очищаем выбранных сотрудников
        this.data.selectedEmployees.clear();
        
        // Обновляем UI
        this.generateEmployeesRows();
        this.updateSelectionUI();
        this.updateAnalytics();
        this.markDataChanged();
        
        this.showNotification(`Удалено ${count} сотрудников`, 'success');
        this.closeAllModals();
    },
    
    // Печать
    showPrintModal: function() {
        this.showModal('print-modal');
    },
    
    printTable: function() {
        const printRange = document.getElementById('print-range').value;
        const printPeriod = document.getElementById('print-period').value;
        const includeTotals = document.getElementById('print-totals').checked;
        const includeCharts = document.getElementById('print-charts').checked;
        const colorPrint = document.getElementById('print-color').checked;
        
        // Создаем временный iframe для печати
        const iframe = document.createElement('iframe');
        iframe.style.position = 'absolute';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = 'none';
        iframe.style.visibility = 'hidden';
        document.body.appendChild(iframe);
        
        const doc = iframe.contentWindow.document;
        
        // Подготавливаем данные для печати
        const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
                           'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
        const currentMonthName = monthNames[this.data.currentMonth];
        
        // Собираем HTML для печати
        let html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Табель учета рабочего времени - ${currentMonthName} ${this.data.currentYear}</title>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { font-family: 'Inter', Arial, sans-serif; font-size: 10pt; margin: 20px; color: #1f2937; }
                    .print-header { text-align: center; margin-bottom: 30px; padding-bottom: 15px; border-bottom: 2px solid #e5e7eb; }
                    .print-header h1 { margin: 0; font-size: 24pt; font-weight: 600; color: #1f2937; }
                    .print-header h2 { margin: 10px 0; font-size: 16pt; font-weight: 500; color: #4b5563; }
                    .print-info { margin: 15px 0; font-size: 10pt; color: #6b7280; text-align: center; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 9pt; border: 1px solid #d1d5db; }
                    th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: center; vertical-align: middle; }
                    th { background-color: #f9fafb; font-weight: 600; color: #374151; }
                    .weekend { background-color: #f8fafc; }
                    .mark-cell { font-weight: bold; }
                    .print-footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; font-size: 10pt; color: #6b7280; text-align: center; }
                    .print-signature { margin-top: 30px; display: flex; justify-content: space-between; }
                    .signature-block { width: 45%; }
                    .signature-line { border-top: 1px solid #9ca3af; margin-top: 40px; padding-top: 5px; }
                    @media print {
                        body { margin: 0; padding: 10px; }
                        .no-print { display: none !important; }
                        table { page-break-inside: auto; }
                        tr { page-break-inside: avoid; page-break-after: auto; }
                        thead { display: table-header-group; }
                    }
                    @page { margin: 1cm; }
                </style>
            </head>
            <body>
                <div class="print-header">
                    <h1>Табель учета рабочего времени</h1>
                    <h2>${currentMonthName} ${this.data.currentYear}</h2>
                    <div class="print-info">
                        Дата печати: ${new Date().toLocaleDateString('ru-RU')} | 
                        Всего сотрудников: ${this.data.employees.filter(e => !e.hidden).length}
                    </div>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th style="width: 30px;">№</th>
                            <th style="width: 180px; text-align: left;">ФИО</th>
                            <th style="width: 120px; text-align: left;">Отдел</th>
                            <th style="width: 140px; text-align: left;">Должность</th>
                            <th style="width: 80px;">Таб. №</th>
        `;
        
        // Заголовки дней
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const dayClass = isWeekend ? 'weekend' : '';
            html += `<th class="${dayClass}" style="width: 30px;">${day}</th>`;
        }
        
        if (includeTotals) {
            html += `<th style="width: 60px;">Итого</th>`;
        }
        
        html += `</tr></thead><tbody>`;
        
        const monthKey = this.getMonthKey();
        let rowNum = 1;
        
        // Данные сотрудников
        this.data.employees.forEach((employee, index) => {
            if (employee.hidden) return;
            
            html += `<tr>`;
            html += `<td>${rowNum++}</td>`;
            html += `<td style="text-align: left;">${employee.fullName}</td>`;
            html += `<td style="text-align: left;">${employee.department}</td>`;
            html += `<td style="text-align: left;">${employee.position}</td>`;
            html += `<td>${employee.employeeId}</td>`;
            
            let totalHours = 0;
            
            // Данные по дням
            for (let day = 1; day <= this.data.daysInMonth; day++) {
                const dayData = employee.hours && employee.hours[monthKey] && employee.hours[monthKey][day] 
                    ? employee.hours[monthKey][day] 
                    : { mark: '', hours: 0 };
                
                const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
                const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                
                let cellClass = '';
                let cellContent = '';
                
                if (dayData.mark) {
                    cellClass = 'mark-cell';
                    cellContent = dayData.mark;
                    
                    // Цвета для печати
                    if (colorPrint) {
                        const mark = this.marks[dayData.mark];
                        if (mark) {
                            html += `<td class="${cellClass} ${isWeekend ? 'weekend' : ''}" 
                                   style="background-color: ${mark.bgColor}; color: ${mark.color}; font-weight: bold;">${cellContent}</td>`;
                        } else {
                            html += `<td class="${cellClass} ${isWeekend ? 'weekend' : ''}">${cellContent}</td>`;
                        }
                    } else {
                        html += `<td class="${cellClass} ${isWeekend ? 'weekend' : ''}">${cellContent}</td>`;
                    }
                } else if (dayData.hours > 0) {
                    cellContent = Number.isInteger(dayData.hours) ? dayData.hours : dayData.hours.toFixed(1);
                    html += `<td class="${isWeekend ? 'weekend' : ''}">${cellContent}</td>`;
                } else {
                    html += `<td class="${isWeekend ? 'weekend' : ''}"></td>`;
                }
                
                totalHours += dayData.hours || 0;
            }
            
            if (includeTotals) {
                html += `<td><strong>${totalHours.toFixed(1)}</strong></td>`;
            }
            
            html += `</tr>`;
        });
        
        html += `</tbody></table>`;
        
        // Подвал с подписями
        html += `
            <div class="print-footer">
                <div class="print-signature">
                    <div class="signature-block">
                        <div class="signature-line"></div>
                        <div style="text-align: center; margin-top: 5px;">Руководитель отдела</div>
                    </div>
                    <div class="signature-block">
                        <div class="signature-line"></div>
                        <div style="text-align: center; margin-top: 5px;">Сотрудник отдела кадров</div>
                    </div>
                </div>
                <p style="margin-top: 30px; font-size: 9pt; color: #9ca3af;">
                    Документ сгенерирован системой учета рабочего времени
                </p>
            </div>
        </body>
        </html>
        `;
        
        doc.open();
        doc.write(html);
        doc.close();
        
        // Печать
        setTimeout(() => {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
            
            // Удаляем iframe после печати
            setTimeout(() => {
                document.body.removeChild(iframe);
            }, 1000);
        }, 500);
        
        this.closeAllModals();
        this.showNotification('Табель подготовлен для печати', 'success');
    },
    
    // Экспорт в Excel
    exportToExcel: function() {
        const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
                           'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
        const currentMonthName = monthNames[this.data.currentMonth];
        
        // Создаем CSV данные
        let csv = `Табель учета рабочего времени - ${currentMonthName} ${this.data.currentYear}\n`;
        csv += `Дата экспорта: ${new Date().toLocaleDateString('ru-RU')}\n\n`;
        csv += 'ФИО;Отдел;Должность;Табельный №;';
        
        // Добавляем заголовки дней
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            csv += `${day};`;
        }
        
        csv += 'Итого часов\n';
        
        const monthKey = this.getMonthKey();
        
        // Добавляем данные сотрудников
        this.data.employees.forEach(employee => {
            if (employee.hidden) return;
            
            csv += `"${employee.fullName}";"${employee.department}";"${employee.position}";${employee.employeeId};`;
            
            let total = 0;
            for (let day = 1; day <= this.data.daysInMonth; day++) {
                const dayData = employee.hours && employee.hours[monthKey] && employee.hours[monthKey][day];
                const hours = dayData ? dayData.hours : 0;
                csv += `${hours};`;
                total += hours;
            }
            
            csv += `${total}\n`;
        });
        
        // Добавляем итоговую строку
        csv += '\n';
        csv += 'Итого по всем сотрудникам;;;;';
        
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            let dayTotal = 0;
            this.data.employees.forEach(employee => {
                if (employee.hidden) return;
                const dayData = employee.hours && employee.hours[monthKey] && employee.hours[monthKey][day];
                dayTotal += dayData ? dayData.hours : 0;
            });
            csv += `${dayTotal};`;
        }
        
        // Создаем и скачиваем файл
        const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `Табель_${currentMonthName}_${this.data.currentYear}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showNotification('Табель экспортирован в CSV', 'success');
    },
    
    // Планировщик
    showPlanningModal: function() {
        this.showModal('planning-modal');
        
        // Устанавливаем даты по умолчанию
        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);
        
        document.getElementById('planning-start').value = today.toISOString().split('T')[0];
        document.getElementById('planning-end').value = nextWeek.toISOString().split('T')[0];
        
        // Генерируем календарь
        this.generatePlanningCalendar();
        
        // Генерируем список сотрудников
        this.generatePlanningEmployeesList();
    },
    
    generatePlanningCalendar: function() {
        const container = document.getElementById('month-calendar');
        container.innerHTML = '';
        
        // Заголовки дней недели
        const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        weekdays.forEach(day => {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day weekday-header';
            dayEl.textContent = day;
            dayEl.style.fontWeight = 'bold';
            container.appendChild(dayEl);
        });
        
        // Первый день месяца
        const firstDay = new Date(this.data.currentYear, this.data.currentMonth, 1).getDay();
        const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;
        
        // Пустые ячейки до первого дня
        for (let i = 0; i < adjustedFirstDay; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day empty';
            container.appendChild(emptyDay);
        }
        
        // Дни месяца
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            dayEl.textContent = day;
            dayEl.dataset.day = day;
            
            const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
            
            // Выходные
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                dayEl.classList.add('weekend');
            }
            
            // Обработчик клика для выбора диапазона
            dayEl.addEventListener('click', () => {
                const startInput = document.getElementById('planning-start');
                const endInput = document.getElementById('planning-end');
                
                if (!startInput.value || (startInput.value && endInput.value)) {
                    // Начинаем новый диапазон
                    startInput.value = `${this.data.currentYear}-${String(this.data.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    endInput.value = '';
                    
                    // Сбрасываем выделение
                    document.querySelectorAll('.calendar-day.selected').forEach(el => {
                        el.classList.remove('selected');
                    });
                } else {
                    // Завершаем диапазон
                    const startDate = new Date(startInput.value);
                    const endDate = new Date(this.data.currentYear, this.data.currentMonth, day);
                    
                    if (endDate >= startDate) {
                        endInput.value = `${this.data.currentYear}-${String(this.data.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        
                        // Выделяем все дни в диапазоне
                        document.querySelectorAll('.calendar-day').forEach(el => {
                            const elDay = parseInt(el.dataset.day);
                            if (elDay && elDay >= startDate.getDate() && elDay <= day) {
                                el.classList.add('selected');
                            }
                        });
                    } else {
                        // Если конечная дата раньше начальной, меняем их местами
                        endInput.value = startInput.value;
                        startInput.value = `${this.data.currentYear}-${String(this.data.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    }
                }
                
                dayEl.classList.add('selected');
            });
            
            container.appendChild(dayEl);
        }
    },
    
    generatePlanningEmployeesList: function() {
        const container = document.getElementById('planning-employees');
        container.innerHTML = '';
        
        this.data.employees.forEach(employee => {
            const item = document.createElement('div');
            item.className = 'employee-check-item';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `planning-emp-${employee.id}`;
            checkbox.dataset.employeeId = employee.id;
            checkbox.checked = this.data.selectedEmployees.has(employee.id);
            
            const label = document.createElement('label');
            label.htmlFor = `planning-emp-${employee.id}`;
            label.textContent = `${employee.fullName} (${employee.department})`;
            
            item.appendChild(checkbox);
            item.appendChild(label);
            container.appendChild(item);
            
            // Обработчик для обновления выбора
            checkbox.addEventListener('change', (e) => {
                this.toggleEmployeeSelection(employee.id, e.target.checked);
            });
        });
    },
    
    // Применение планировщика
    applyPlanning: function() {
        const absenceType = document.querySelector('.btn-absence.active')?.dataset.type || 'vacation';
        const startDate = document.getElementById('planning-start').value;
        const endDate = document.getElementById('planning-end').value;
        
        if (!startDate || !endDate) {
            this.showNotification('Укажите период', 'warning');
            return;
        }
        
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (start > end) {
            this.showNotification('Начальная дата не может быть позже конечной', 'error');
            return;
        }
        
        // Определяем отметку по типу отсутствия
        const markMap = {
            'vacation': 'ОТ',
            'sick': 'Б',
            'business': 'К',
            'dayoff': 'В'
        };
        
        const markCode = markMap[absenceType] || 'ОТ';
        const mark = this.marks[markCode];
        
        if (!mark) {
            this.showNotification('Некорректный тип отсутствия', 'error');
            return;
        }
        
        // Получаем выбранных сотрудников
        const selectedEmployees = Array.from(this.data.selectedEmployees)
            .map(id => this.data.employees.find(emp => emp.id == id))
            .filter(Boolean);
        
        if (selectedEmployees.length === 0) {
            this.showNotification('Выберите сотрудников', 'warning');
            return;
        }
        
        // Сохраняем в историю перед планированием
        this.saveToHistory(`Планирование отсутствия (${absenceType})`);
        
        const monthKey = this.getMonthKey();
        
        selectedEmployees.forEach(employee => {
            if (!employee.hours) employee.hours = {};
            if (!employee.hours[monthKey]) {
                employee.hours[monthKey] = {};
                for (let d = 1; d <= this.data.daysInMonth; d++) {
                    employee.hours[monthKey][d] = {
                        mark: '',
                        hours: 0,
                        createdAt: new Date().toISOString()
                    };
                }
            }
            
            // Конвертируем даты в номера дней месяца
            const startDay = start.getDate();
            const endDay = end.getDate();
            
            for (let day = Math.max(1, startDay); day <= Math.min(this.data.daysInMonth, endDay); day++) {
                employee.hours[monthKey][day] = {
                    mark: markCode,
                    hours: mark.hours,
                    planned: true,
                    absenceType: absenceType,
                    plannedAt: new Date().toISOString()
                };
            }
            
            this.updateEmployeeRow(employee.id);
        });
        
        this.markDataChanged();
        this.updateAnalytics();
        this.closeAllModals();
        this.showNotification(`Отсутствие спланировано для ${selectedEmployees.length} сотрудников`, 'success');
    },
    
    // Дополнительные методы
    
    // Экспорт статистики
    exportStatistics: function() {
        const stats = this.getStatistics();
        
        let csv = 'Статистика по табелю учета рабочего времени\n';
        csv += `Период: ${monthNames[this.data.currentMonth]} ${this.data.currentYear}\n`;
        csv += `Дата формирования: ${new Date().toLocaleDateString('ru-RU')}\n\n`;
        
        csv += 'Общая статистика\n';
        csv += `Всего сотрудников;${stats.totalEmployees}\n`;
        csv += `Средние часы в день;${stats.averageHours}\n`;
        csv += `Посещаемость;${stats.attendanceRate}%\n`;
        csv += `Переработка;${stats.overtimeHours}ч\n\n`;
        
        csv += 'Статистика по отделам\n';
        Object.entries(stats.departments).forEach(([dept, count]) => {
            csv += `${dept};${count}\n`;
        });
        
        csv += '\nСтатистика по должностям\n';
        Object.entries(stats.positions).forEach(([pos, count]) => {
            csv += `${pos};${count}\n`;
        });
        
        // Создаем и скачиваем файл
        const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `Статистика_${this.data.currentMonth + 1}_${this.data.currentYear}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showNotification('Статистика экспортирована', 'success');
    },
    
    // Получение статистики
    getStatistics: function() {
        const stats = {
            totalEmployees: this.data.employees.filter(e => !e.hidden).length,
            departments: {},
            positions: {},
            averageHours: document.getElementById('avg-hours').textContent,
            attendanceRate: document.getElementById('attendance-rate').textContent,
            overtimeHours: document.getElementById('overtime-hours').textContent,
            activeEmployees: document.getElementById('active-employees').textContent
        };
        
        this.data.employees.forEach(employee => {
            if (employee.hidden) return;
            
            stats.departments[employee.department] = 
                (stats.departments[employee.department] || 0) + 1;
            
            stats.positions[employee.position] = 
                (stats.positions[employee.position] || 0) + 1;
        });
        
        return stats;
    },
    
    // Проверка на наличие несохраненных данных
    hasUnsavedChanges: function() {
        return this.data.isDataChanged;
    },
    
    // Сброс данных (для тестирования)
    resetData: function() {
        if (confirm('Вы уверены, что хотите сбросить все данные? Это действие нельзя отменить.')) {
            localStorage.removeItem('timesheet_data');
            this.data.employees = [];
            this.data.selectedEmployees.clear();
            this.data.isDataChanged = false;
            this.data.history = [];
            this.data.historyIndex = -1;
            
            this.generateSampleData();
            this.generateTable();
            this.updateAnalytics();
            this.updateUI();
            
            this.showNotification('Данные сброшены', 'success');
        }
    },

    // Расчет рабочих дней в месяце
calculateWorkDaysInMonth: function() {
    let workDays = 0;
    
    for (let day = 1; day <= this.data.daysInMonth; day++) {
        if (!this.isWeekend(day)) {
            workDays++;
        }
    }
    
    return workDays;
},

// Расчет рабочих дней в прошедшей части месяца
calculateWorkDaysPassed: function(daysPassed) {
    let workDays = 0;
    
    for (let day = 1; day <= daysPassed; day++) {
        if (!this.isWeekend(day)) {
            workDays++;
        }
    }
    
    return workDays;
},

// Проверка, является ли день выходным
isWeekend: function(day) {
    const dayOfWeek = new Date(this.data.currentYear, this.data.currentMonth, day).getDay();
    return dayOfWeek === 0 || dayOfWeek === 6; // 0 - воскресенье, 6 - суббота
},

// Сброс аналитики при отсутствии данных
resetAnalytics: function() {
    document.getElementById('avg-hours').textContent = '0';
    document.getElementById('attendance-rate').textContent = '0%';
    document.getElementById('absent-count').textContent = '0';
    document.getElementById('overtime-hours').textContent = '0';
    document.getElementById('active-employees').textContent = '0';
},

// Метод для экспорта бэкапа
exportBackup: function() {
    try {
        const saveData = {
            employees: this.data.employees,
            lastSave: new Date().toISOString(),
            appVersion: '3.1',
            currentMonth: this.data.currentMonth,
            currentYear: this.data.currentYear,
            backupDate: new Date().toISOString()
        };
        
        // Создаем JSON-файл
        const dataStr = JSON.stringify(saveData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        // Создаем ссылку для скачивания
        const downloadUrl = URL.createObjectURL(dataBlob);
        const downloadLink = document.createElement('a');
        downloadLink.href = downloadUrl;
        downloadLink.download = `timesheet_backup_${new Date().toISOString().split('T')[0]}.json`;
        
        // Добавляем на страницу и кликаем
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        
        // Освобождаем память
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 100);
        
        this.showNotification('Бэкап создан и скачан', 'success');
        console.log('💾 Бэкап экспортирован');
        
    } catch (error) {
        console.error('Ошибка при создании бэкапа:', error);
        this.showNotification('Ошибка при создании бэкапа', 'error');
    }
},

// Метод для импорта бэкапа
importBackup: function(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
        try {
            const backupData = JSON.parse(e.target.result);
            
            // Проверяем структуру данных
            if (!backupData.employees || !Array.isArray(backupData.employees)) {
                throw new Error('Неверный формат файла бэкапа');
            }
            
            // Показываем окно подтверждения
            if (confirm(`Восстановить бэкап от ${new Date(backupData.backupDate || backupData.lastSave).toLocaleString()}?\nБудет восстановлено ${backupData.employees.length} сотрудников.\nТекущие данные будут перезаписаны!`)) {
                
                // Сохраняем текущие данные в историю на всякий случай
                this.saveToHistory('Перед восстановлением бэкапа');
                
                // Восстанавливаем данные
                this.data.employees = backupData.employees;
                
                // Восстанавливаем месяц/год если есть
                if (backupData.currentMonth !== undefined && backupData.currentYear !== undefined) {
                    this.data.currentMonth = backupData.currentMonth;
                    this.data.currentYear = backupData.currentYear;
                    this.data.daysInMonth = new Date(
                        this.data.currentYear, 
                        this.data.currentMonth + 1, 
                        0
                    ).getDate();
                }
                
                // Сохраняем в LocalStorage
                localStorage.setItem('timesheet_data', JSON.stringify({
                    employees: this.data.employees,
                    lastSave: new Date().toISOString(),
                    appVersion: '3.1',
                    currentMonth: this.data.currentMonth,
                    currentYear: this.data.currentYear
                }));
                
                // Обновляем интерфейс
                this.generateTable();
                this.updateAnalytics();
                this.updateUI();
                
                this.showNotification(`Бэкап восстановлен! ${backupData.employees.length} сотрудников загружено`, 'success');
            }
            
        } catch (error) {
            console.error('Ошибка при импорте бэкапа:', error);
            this.showNotification('Ошибка при импорте файла. Проверьте формат.', 'error');
        }
    };
    
    reader.onerror = () => {
        this.showNotification('Ошибка чтения файла', 'error');
    };
    
    reader.readAsText(file);
},

// Метод для загрузки бэкапа через input
loadBackupFile: function() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.style.display = 'none';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            this.importBackup(file);
        }
    };
    
    document.body.appendChild(input);
    input.click();
    document.body.removeChild(input);
},

// Метод для управления бэкапами (показывает список бэкапов)
showBackupManager: function() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'backup-modal';
    modal.style.display = 'flex';
    
    // Получаем все бэкапы из LocalStorage
    const backupKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('timesheet_backup_')) {
            backupKeys.push(key);
        }
    }
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Управление бэкапами</h3>
                <button class="close-backup-modal">&times;</button>
            </div>
            <div class="modal-body">
                <div class="backup-actions">
                    <button class="btn btn-primary" id="create-backup-btn">
                        <i class="fas fa-plus"></i> Создать новый бэкап
                    </button>
                    <button class="btn btn-secondary" id="load-backup-btn">
                        <i class="fas fa-upload"></i> Загрузить бэкап из файла
                    </button>
                </div>
                
                ${backupKeys.length > 0 ? `
                    <div class="backup-list">
                        <h4>Сохраненные бэкапы:</h4>
                        <div class="backup-items">
                            ${backupKeys.map(key => {
                                const data = JSON.parse(localStorage.getItem(key));
                                const date = new Date(data.backupDate || data.lastSave).toLocaleString();
                                return `
                                    <div class="backup-item">
                                        <div class="backup-info">
                                            <strong>${date}</strong>
                                            <span>${data.employees.length} сотрудников</span>
                                        </div>
                                        <div class="backup-actions">
                                            <button class="btn-icon restore-backup" data-key="${key}" title="Восстановить">
                                                <i class="fas fa-redo"></i>
                                            </button>
                                            <button class="btn-icon download-backup" data-key="${key}" title="Скачать">
                                                <i class="fas fa-download"></i>
                                            </button>
                                            <button class="btn-icon delete-backup" data-key="${key}" title="Удалить">
                                                <i class="fas fa-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                ` : '<p>Нет сохраненных бэкапов</p>'}
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary close-backup-modal">Закрыть</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Обработчики событий
    modal.querySelector('.close-backup-modal').addEventListener('click', () => {
        modal.remove();
    });
    
    modal.querySelector('#create-backup-btn').addEventListener('click', () => {
        this.exportBackup();
    });
    
    modal.querySelector('#load-backup-btn').addEventListener('click', () => {
        this.loadBackupFile();
    });
    
    // Обработчики для кнопок в списке
    modal.querySelectorAll('.restore-backup').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const key = e.target.closest('button').dataset.key;
            const backupData = JSON.parse(localStorage.getItem(key));
            
            if (confirm(`Восстановить бэкап от ${new Date(backupData.backupDate || backupData.lastSave).toLocaleString()}?`)) {
                this.importBackup(new Blob([JSON.stringify(backupData)], { type: 'application/json' }));
                modal.remove();
            }
        });
    });
    
    modal.querySelectorAll('.download-backup').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const key = e.target.closest('button').dataset.key;
            const backupData = localStorage.getItem(key);
            const blob = new Blob([backupData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${key}.json`;
            a.click();
            URL.revokeObjectURL(url);
        });
    });
    
    modal.querySelectorAll('.delete-backup').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const key = e.target.closest('button').dataset.key;
            if (confirm('Удалить этот бэкап?')) {
                localStorage.removeItem(key);
                e.target.closest('.backup-item').remove();
            }
        });
    });
    
    // Закрытие по клику на фон
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
},

// Добавьте этот метод ПЕРЕД последней фигурной скобкой объекта TimeSheetApp

// Автоматическое создание бэкапов
startAutoBackup: function() {
    // Проверяем раз в час, нужно ли создать бэкап
    setInterval(() => {
        const today = new Date().toISOString().split('T')[0]; // Текущая дата в формате YYYY-MM-DD
        const lastBackupDate = localStorage.getItem('lastAutoBackupDate');
        
        // Если сегодня еще не создавали бэкап
        if (lastBackupDate !== today) {
            console.log('📦 Создание автоматического бэкапа...');
            
            try {
                // Подготавливаем данные для бэкапа
                const backupData = {
                    employees: this.data.employees,
                    lastSave: new Date().toISOString(),
                    appVersion: '3.1',
                    currentMonth: this.data.currentMonth,
                    currentYear: this.data.currentYear,
                    backupDate: new Date().toISOString(),
                    autoBackup: true,
                    note: 'Автоматический бэкап'
                };
                
                // Сохраняем бэкап с ключом, содержащим дату
                const backupKey = `timesheet_autobackup_${today}`;
                localStorage.setItem(backupKey, JSON.stringify(backupData));
                
                // Сохраняем дату последнего бэкапа
                localStorage.setItem('lastAutoBackupDate', today);
                
                // Оставляем только последние 7 бэкапов
                this.cleanupOldBackups();
                
                console.log('✅ Автобэкап создан:', backupKey);
                
            } catch (error) {
                console.error('Ошибка при создании автобэкапа:', error);
            }
        }
    }, 3600000); // 3600000 мс = 1 час
},

// Очистка старых бэкапов
cleanupOldBackups: function() {
    const backupKeys = [];
    
    // Собираем все ключи автобэкапов
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('timesheet_autobackup_')) {
            backupKeys.push(key);
        }
    }
    
    // Сортируем по дате (старые сначала)
    backupKeys.sort();
    
    // Удаляем старые бэкапы, оставляя только последние 7
    while (backupKeys.length > 7) {
        const oldKey = backupKeys.shift();
        localStorage.removeItem(oldKey);
        console.log('🗑️ Удален старый бэкап:', oldKey);
    }
},

// Метод для просмотра всех бэкапов (для отладки)
showAllBackups: function() {
    console.log('📋 Все бэкапы в LocalStorage:');
    let backupCount = 0;
    
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('timesheet_')) {
            try {
                const data = JSON.parse(localStorage.getItem(key));
                const date = new Date(data.backupDate || data.lastSave).toLocaleString();
                console.log(`${key}: ${date} (${data.employees?.length || 0} сотрудников)`);
                backupCount++;
            } catch (e) {
                console.log(`${key}: (невозможно прочитать)`);
            }
        }
    }
    
    console.log(`Всего бэкапов: ${backupCount}`);
},

  // Добавьте этот метод внутрь TimeSheetApp
fixAllButtonsGlobally: function() {
    console.log('🔧 Глобальный фикс всех кнопок...');
    
    // Фиксим кнопки в основном интерфейсе
    document.querySelectorAll('button').forEach(btn => {
        if (btn.classList.contains('btn-secondary') || 
            btn.textContent.includes('Отмена') || 
            btn.textContent.includes('Закрыть')) {
            
            btn.style.cssText = `
                background: #6b7280 !important;
                color: white !important;
                border: none !important;
                padding: 10px 20px !important;
                border-radius: 6px !important;
                font-weight: 500 !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 8px !important;
                transition: all 0.2s ease !important;
                min-width: 100px !important;
                font-size: 0.95rem !important;
                margin: 0 5px !important;
            `;
        }
    });
    
    console.log('✅ Все кнопки исправлены');
    },  

// УМНЫЕ ПОДСКАЗКИ - метод для показа статистики
showEmployeeStatsTooltip: function(employeeId, element) {
    // Удаляем старые тултипы
    const oldTooltip = document.querySelector('.employee-stats-tooltip');
    if (oldTooltip) oldTooltip.remove();
    
    const employee = this.data.employees.find(e => e.id == employeeId);
    if (!employee) return;
    
    const monthKey = this.getMonthKey();
    let totalHours = 0;
    let daysWorked = 0;
    let absentDays = 0;
    let vacationDays = 0;
    let sickDays = 0;
    
    // Считаем статистику
    if (employee.hours && employee.hours[monthKey]) {
        for (let day = 1; day <= this.data.daysInMonth; day++) {
            const dayData = employee.hours[monthKey][day] || { mark: '', hours: 0 };
            const hours = dayData.hours || 0;
            const mark = dayData.mark || '';
            
            totalHours += hours;
            
            if (hours > 0) daysWorked++;
            if (!mark && hours === 0) absentDays++;
            if (mark === 'ОТ') vacationDays++;
            if (mark === 'Б') sickDays++;
        }
    }
    
    const avgHours = daysWorked > 0 ? (totalHours / daysWorked).toFixed(1) : '0';
    
    // Создаем HTML тултипа
    const tooltip = document.createElement('div');
    tooltip.className = 'employee-stats-tooltip';
    tooltip.innerHTML = `
        <h4>${employee.fullName}</h4>
        <div class="stats-grid">
            <div class="stat-item">
                <span class="stat-label">Всего часов:</span>
                <span class="stat-value">${totalHours}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Среднее/день:</span>
                <span class="stat-value">${avgHours}ч</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Отработано дней:</span>
                <span class="stat-value">${daysWorked}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Пропусков:</span>
                <span class="stat-value">${absentDays}</span>
            </div>
            ${vacationDays > 0 ? `
            <div class="stat-item">
                <span class="stat-label">Отпуск:</span>
                <span class="stat-value">${vacationDays} дн.</span>
            </div>` : ''}
            ${sickDays > 0 ? `
            <div class="stat-item">
                <span class="stat-label">Больничный:</span>
                <span class="stat-value">${sickDays} дн.</span>
            </div>` : ''}
        </div>
        <div class="stats-footer">
            <small>${employee.department} • ${employee.position}</small>
        </div>
    `;
    
    // Позиционируем рядом с элементом
    const rect = element.getBoundingClientRect();
    tooltip.style.left = `${rect.right + 10}px`;
    tooltip.style.top = `${rect.top}px`;
    
    document.body.appendChild(tooltip);
    
    // Удаляем тултип при уходе мыши
    const removeTooltip = () => {
        if (tooltip.parentNode) {
            tooltip.parentNode.removeChild(tooltip);
        }
    };
    
    element.addEventListener('mouseleave', removeTooltip, { once: true });
    tooltip.addEventListener('mouseenter', removeTooltip);
},

};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Очистка консоли для отладки
    console.clear();
    console.log('🚀 Запуск приложения учета рабочего времени...');
    
     const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                opacity: 0;
                transform: translateX(100%);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        @keyframes slideOutRight {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(100%);
            }
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        .highlight-column {
            background-color: rgba(79, 70, 229, 0.1) !important;
        }
        
        .weekday-header {
            background-color: #f8f9fa !important;
            font-weight: bold;
            color: #4b5563;
        }
        
        .calendar-day.empty {
            background-color: transparent !important;
            border-color: transparent !important;
            pointer-events: none;
        }
        
        .modal.active {
            animation: fadeIn 0.3s ease;
        }
        
        .notification {
            animation: slideInRight 0.3s ease;
        }
        
        /* ФИКС ДЛЯ ТАБЛИЦЫ - правильные z-index */
        .time-table thead th {
            position: sticky !important;
            top: 0 !important;
            z-index: 100 !important;
            background: #f8f9fa !important;
        }
        
        .time-table thead th:first-child,
        .time-table thead th:nth-child(2),
        .time-table thead th:nth-child(3),
        .time-table thead th:nth-child(4),
        .time-table thead th:nth-child(5),
        .time-table thead th:nth-child(6) {
            z-index: 101 !important;
        }
        
        .time-table tbody td:first-child,
        .time-table tbody td:nth-child(2),
        .time-table tbody td:nth-child(3) {
            position: sticky !important;
            left: 0;
            background: white !important;
            z-index: 90 !important;
        }
        
        .time-table tbody td:first-child {
            left: 0;
            z-index: 91 !important;
        }
        
        .time-table tbody td:nth-child(2) {
            left: 50px;
            z-index: 91 !important;
        }
        
        .time-table tbody td:nth-child(3) {
            left: 100px;
            z-index: 91 !important;
        }
        
        .time-table tbody tr.selected td {
            background: linear-gradient(90deg, rgba(79, 70, 229, 0.05), white) !important;
            z-index: 95 !important;
        }
        
        /* Мини-график */
        .mini-chart {
            position: relative;
            min-height: 3rem;
            display: flex !important;
            align-items: flex-end;
            gap: 1px;
        }
        
        .chart-bar {
            flex: 1;
            min-width: 2px;
            max-width: 4px;
            transition: all 0.2s ease;
            border-radius: 2px 2px 0 0;
        }
        
        .chart-bar:hover {
            opacity: 0.8;
            transform: scaleY(1.1);
        }
        
        .chart-bar-empty {
            opacity: 0.2;
        }
        
        .bar-day-label {
            font-size: 0.5rem;
            opacity: 0.6;
            margin-top: 2px;
        }
        
        .no-chart-data {
            opacity: 0.5;
        }
        
        /* Индикатор горизонтального скролла */
        .table-container::after {
            content: '↔';
            position: absolute;
            bottom: 10px;
            right: 10px;
            background: #4f46e5;
            color: white;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0.7;
            animation: pulse 2s infinite;
            pointer-events: none;
            z-index: 1000;
            font-size: 14px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        @keyframes pulse {
            0% { opacity: 0.7; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.1); }
            100% { opacity: 0.7; transform: scale(1); }
        }
        
        /* Загрузка */
        .loading {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(255, 255, 255, 0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            font-size: 1.2rem;
            color: #4f46e5;
        }
        
        .spinner {
            width: 40px;
            height: 40px;
            border: 4px solid #e5e7eb;
            border-top: 4px solid #4f46e5;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-right: 15px;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
    
    // Добавляем экран загрузки
    const loadingScreen = document.createElement('div');
    loadingScreen.className = 'loading';
    loadingScreen.innerHTML = `
        <div class="spinner"></div>
        <div>Загрузка приложения...</div>
    `;
    document.body.appendChild(loadingScreen);
    
    // Запуск приложения с задержкой для отображения загрузки
    setTimeout(() => {
        TimeSheetApp.init();
        document.body.removeChild(loadingScreen);
        
        // Добавляем информацию о горячих клавишах
        const hotkeysInfo = document.createElement('div');
        hotkeysInfo.id = 'hotkeys-info';
        hotkeysInfo.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: #1f2937;
            color: white;
            padding: 10px 15px;
            border-radius: var(--radius-md);
            font-size: 0.8rem;
            z-index: 999;
            opacity: 0;
            transform: translateY(10px);
            transition: all 0.3s ease;
            box-shadow: var(--shadow-lg);
        `;
        hotkeysInfo.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 5px;">Горячие клавиши:</div>
            <div>Ctrl+S - Сохранить</div>
            <div>Ctrl+Z - Отменить</div>
            <div>Ctrl+Y - Повторить</div>
            <div>ESC - Закрыть окна</div>
        `;
        document.body.appendChild(hotkeysInfo);
        
        // Показываем подсказку на 5 секунд
        setTimeout(() => {
            hotkeysInfo.style.opacity = '1';
            hotkeysInfo.style.transform = 'translateY(0)';
            
            setTimeout(() => {
                hotkeysInfo.style.opacity = '0';
                hotkeysInfo.style.transform = 'translateY(10px)';
                
                setTimeout(() => {
                    if (hotkeysInfo.parentNode) {
                        hotkeysInfo.parentNode.removeChild(hotkeysInfo);
                    }
                }, 300);
            }, 5000);
        }, 1000);
        
        console.log('🎉 Приложение успешно запущено!');
    }, 500);

    // ЭКСТРЕННЫЙ ФИКС - ПЕРЕГЕНЕРАЦИЯ ТАБЛИЦЫ С ПРАВИЛЬНЫМИ Z-INDEX
function fixTableZIndex() {
    const table = document.querySelector('.time-table');
    if (!table) return;
    
    // Сбросим все z-index
    table.querySelectorAll('th, td').forEach(cell => {
        cell.style.zIndex = '';
        cell.style.position = '';
    });
    
    // Установим правильные z-index
    // 1. Заголовки
    table.querySelectorAll('thead th').forEach((th, index) => {
        th.style.position = 'sticky';
        th.style.zIndex = '1000';
        th.style.top = '0';
        th.style.background = '#f8f9fa';
        
        // Фиксируем первые 3 колонки
        if (index < 3) {
            th.style.left = `${index * 50}px`;
            th.style.zIndex = '1001';
            th.style.boxShadow = '2px 0 5px rgba(0,0,0,0.1)';
        }
    });
    
    // 2. Ячейки тела таблицы
    table.querySelectorAll('tbody td').forEach((td, index) => {
        const rowIndex = td.parentElement.rowIndex;
        const cellIndex = td.cellIndex;
        
        // Фиксируем первые 3 колонки
        if (cellIndex < 3) {
            td.style.position = 'sticky';
            td.style.left = `${cellIndex * 50}px`;
            td.style.zIndex = '900'; // Ниже заголовков
            td.style.background = 'white';
            td.style.boxShadow = '2px 0 5px rgba(0,0,0,0.1)';
            
            // Увеличиваем z-index для каждой строки
            td.style.zIndex = (900 + rowIndex).toString();
        } else {
            td.style.zIndex = '1';
        }
    });
    
    console.log('✅ Z-index исправлен');
}

// Запустите после загрузки страницы
setTimeout(fixTableZIndex, 1000);



});

// Глобальные методы для отладки (только для разработки)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.TimeSheetApp = TimeSheetApp;
    console.log('🔧 Режим разработки: приложение доступно через window.TimeSheetApp');
    console.log('Доступные методы отладки:');
    console.log('- TimeSheetApp.resetData() - сбросить данные');
    console.log('- TimeSheetApp.exportStatistics() - экспорт статистики');
    console.log('- TimeSheetApp.undo() / TimeSheetApp.redo() - отмена/повтор действий');
}