create table financial_data (
  id bigint generated always as identity primary key,
  area text not null,
  team text not null,
  report_date date not null,
  sales_amount numeric(12,2) not null,
  created_at timestamptz default now(),
  unique (team, report_date)
);

create view financial_data_v as
select *,
  case when extract(month from report_date) in (3,4,5) then 'Spring'
       when extract(month from report_date) in (6,7,8) then 'Summer'
       when extract(month from report_date) in (9,10,11) then 'Autumn'
       else 'Winter' end as season
from financial_data;
