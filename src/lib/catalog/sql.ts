import type { Seed } from './index';

// From LeetCode SQL 50. [slug, title, level, topic, number, hint]
const rows: [string, string, Seed['level'], string, number, string][] = [
	['recyclable-and-low-fat-products', 'Recyclable and Low Fat Products', 'E', 'Filters and conditions', 1757, 'Two conditions must both be true.'],
	['find-customer-referee', 'Find Customer Referee', 'E', 'Filters and conditions', 584, 'What does NULL <> 2 return? Rows with an empty referee are easy to lose.'],
	['article-views-i', 'Article Views I', 'E', 'Filters and conditions', 1148, 'The author and the viewer are the same person, and the result must have no duplicates.'],
	['replace-employee-id-with-the-unique-identifier', 'Replace Employee ID With The Unique Identifier', 'E', 'Joins', 1378, 'Employees without a match must still appear.'],
	['customer-who-visited-but-did-not-make-any-transactions', 'Customer Who Visited but Did Not Make Any Transactions', 'E', 'Joins', 1581, 'Join first, then keep the rows without a match.'],
	['rising-temperature', 'Rising Temperature', 'E', 'Joins', 197, 'Join the table with itself on the date, not on the id.'],
	['average-selling-price', 'Average Selling Price', 'E', 'Aggregation', 1251, 'This average is weighted by units sold. What about products that have not sold yet?'],
	['project-employees-i', 'Project Employees I', 'E', 'Aggregation', 1075, 'Join, group by project, then round.'],
	['queries-quality-and-percentage', 'Queries Quality and Percentage', 'E', 'Aggregation', 1211, 'A percentage can be computed as the average of 0 and 1 values.'],
	['students-and-examinations', 'Students and Examinations', 'E', 'Joins', 1280, 'Build every pair of student and subject first.'],
	['second-highest-salary', 'Second Highest Salary', 'M', 'Subqueries', 176, 'Equal salaries count once, and an empty result must become NULL.'],
	['managers-with-at-least-5-direct-reports', 'Managers with at Least 5 Direct Reports', 'M', 'Aggregation', 570, 'Count the reports per manager, filter the groups, then fetch the names.'],
	['confirmation-rate', 'Confirmation Rate', 'M', 'Aggregation', 1934, 'Users with no requests still appear, with a value of 0.'],
	['monthly-transactions-i', 'Monthly Transactions I', 'M', 'Aggregation', 1193, 'One GROUP BY with several conditional counts inside.'],
	['immediate-food-delivery-ii', 'Immediate Food Delivery II', 'M', 'Subqueries', 1174, 'Find each customer\'s first order before computing the percentage.'],
	['game-play-analysis-iv', 'Game Play Analysis IV', 'M', 'Subqueries', 550, 'Start from each player\'s first login date, then check the day after it.'],
	['product-price-at-a-given-date', 'Product Price at a Given Date', 'M', 'Window functions', 1164, 'Take the last change before that date. Products that never changed keep the initial price.'],
	['last-person-to-fit-in-the-bus', 'Last Person to Fit in the Bus', 'M', 'Window functions', 1204, 'Compute a running total of weight in boarding order.'],
	['consecutive-numbers', 'Consecutive Numbers', 'M', 'Window functions', 180, 'Compare each row with the two rows next to it.'],
	['restaurant-growth', 'Restaurant Growth', 'M', 'Window functions', 1321, 'Sum per day first, then build the 7-day window.'],
	['movie-rating', 'Movie Rating', 'M', 'Aggregation', 1341, 'These are two separate questions whose results are stacked.'],
	['friend-requests-ii-who-has-the-most-friends', 'Friend Requests II: Who Has the Most Friends', 'M', 'Aggregation', 602, 'Friendship goes both ways. Stack the two columns into one.'],
	['department-top-three-salaries', 'Department Top Three Salaries', 'H', 'Window functions', 185, 'The top three distinct salaries, not three people. Which ranking function fits?']
];

// The remaining free Easy database problems on LeetCode. [slug, title, topic, number]
const easy: [string, string, string, number][] = [
	['combine-two-tables', 'Combine Two Tables', 'Joins', 175],
	['employees-earning-more-than-their-managers', 'Employees Earning More Than Their Managers', 'Joins', 181],
	['duplicate-emails', 'Duplicate Emails', 'Aggregation', 182],
	['customers-who-never-order', 'Customers Who Never Order', 'Joins', 183],
	['delete-duplicate-emails', 'Delete Duplicate Emails', 'Subqueries', 196],
	['game-play-analysis-i', 'Game Play Analysis I', 'Aggregation', 511],
	['employee-bonus', 'Employee Bonus', 'Joins', 577],
	['customer-placing-the-largest-number-of-orders', 'Customer Placing the Largest Number of Orders', 'Aggregation', 586],
	['big-countries', 'Big Countries', 'Filters and conditions', 595],
	['classes-with-at-least-5-students', 'Classes With at Least 5 Students', 'Aggregation', 596],
	['sales-person', 'Sales Person', 'Joins', 607],
	['triangle-judgement', 'Triangle Judgement', 'Filters and conditions', 610],
	['biggest-single-number', 'Biggest Single Number', 'Subqueries', 619],
	['not-boring-movies', 'Not Boring Movies', 'Filters and conditions', 620],
	['swap-sex-of-employees', 'Swap Sex of Employees', 'Filters and conditions', 627],
	['actors-and-directors-who-cooperated-at-least-three-times', 'Actors and Directors Who Cooperated At Least Three Times', 'Aggregation', 1050],
	['product-sales-analysis-i', 'Product Sales Analysis I', 'Joins', 1068],
	['sales-analysis-iii', 'Sales Analysis III', 'Aggregation', 1084],
	['user-activity-for-the-past-30-days-i', 'User Activity for the Past 30 Days I', 'Aggregation', 1141],
	['reformat-department-table', 'Reformat Department Table', 'Pivoting', 1179],
	['list-the-products-ordered-in-a-period', 'List the Products Ordered in a Period', 'Joins', 1327],
	['top-travellers', 'Top Travellers', 'Joins', 1407],
	['group-sold-products-by-the-date', 'Group Sold Products By The Date', 'Aggregation', 1484],
	['find-users-with-valid-e-mails', 'Find Users With Valid E-Mails', 'Strings and patterns', 1517],
	['patients-with-a-condition', 'Patients With a Condition', 'Strings and patterns', 1527],
	['bank-account-summary-ii', 'Bank Account Summary II', 'Joins', 1587],
	['percentage-of-users-attended-a-contest', 'Percentage of Users Attended a Contest', 'Aggregation', 1633],
	['average-time-of-process-per-machine', 'Average Time of Process per Machine', 'Joins', 1661],
	['fix-names-in-a-table', 'Fix Names in a Table', 'Strings and patterns', 1667],
	['invalid-tweets', 'Invalid Tweets', 'Strings and patterns', 1683],
	['daily-leads-and-partners', 'Daily Leads and Partners', 'Aggregation', 1693],
	['find-followers-count', 'Find Followers Count', 'Aggregation', 1729],
	['the-number-of-employees-which-report-to-each-employee', 'The Number of Employees Which Report to Each Employee', 'Joins', 1731],
	['find-total-time-spent-by-each-employee', 'Find Total Time Spent by Each Employee', 'Aggregation', 1741],
	['primary-department-for-each-employee', 'Primary Department for Each Employee', 'Subqueries', 1789],
	['rearrange-products-table', 'Rearrange Products Table', 'Pivoting', 1795],
	['calculate-special-bonus', 'Calculate Special Bonus', 'Filters and conditions', 1873],
	['the-latest-login-in-2020', 'The Latest Login in 2020', 'Aggregation', 1890],
	['employees-with-missing-information', 'Employees With Missing Information', 'Joins', 1965],
	['employees-whose-manager-left-the-company', 'Employees Whose Manager Left the Company', 'Subqueries', 1978],
	['number-of-unique-subjects-taught-by-each-teacher', 'Number of Unique Subjects Taught by Each Teacher', 'Aggregation', 2356],
	['find-valid-emails', 'Find Valid Emails', 'Strings and patterns', 3436],
	['find-products-with-valid-serial-numbers', 'Find Products with Valid Serial Numbers', 'Strings and patterns', 3465],
	['find-books-with-no-available-copies', 'Find Books with No Available Copies', 'Joins', 3570],
	['find-users-with-high-token-usage', 'Find Users with High Token Usage', 'Aggregation', 3793],
];

const selected: Seed[] = rows.map(([id, title, level, topic, number, hint]) => ({
	id,
	title,
	level,
	topic,
	number,
	hint,
	url: `https://leetcode.com/problems/${id}/`
}));

export const sql: Seed[] = [
	...selected,
	...easy.map(([id, title, topic, number]): Seed => ({ id, title, level: 'E', topic, number, url: `https://leetcode.com/problems/${id}/` }))
];
