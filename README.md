# Automated Excel-to-Power BI ETL Pipeline (n8n + Supabase)

An automated ETL (Extract, Transform, Load) pipeline that replaces manual Power Query transformations. This system ingests messy Excel spreadsheets, cleans and standardizes the data using custom scripts in **n8n**, stores the structured records in **Supabase (PostgreSQL)** and connects directly to **Power BI** for interactive visualization.

## 🚀 Why This Architecture?
Instead of relying on manual, file-based Power Query steps that can break when raw spreadsheets change, this pipeline decouples data cleaning from visualization:
* **Zero Manual Intervention:** Triggered automatically upon file upload/update.
* **Centralized Storage:** Clean data lives in a scalable PostgreSQL database (Supabase) rather than local files.
* **Programmatic Cleaning:** Handles complex parsing, deduplication and formatting rules reliably via n8n's Code node.

## 🏗️ Data Flow Architecture
`[Messy Excel File]` ➔ `[n8n Workflow (Extract & Code Node Cleaning)]` ➔ `[Supabase PostgreSQL]` ➔ `[Power BI Dashboard]`

*(Tip: Replace this line with a screenshot of your n8n canvas: `![n8n Workflow](assets/n8n-workflow.png)`)*

## 🛠️ Tech Stack
* **Data Source:** Raw Microsoft Excel (`.xlsx` / `.csv`)
* **Orchestration & ETL:** n8n
* **Data Transformation:** JavaScript (n8n Code Node)
* **Database:** Supabase (PostgreSQL)
* **Business Intelligence:** Microsoft Power BI

## 📊 Dashboard Preview
*(Tip: Add a screenshot of your final dashboard here: `![Power BI Dashboard](assets/powerbi-dashboard.png)`)*

## ⚙️ Setup & Installation
1. **Database Setup:** Run the SQL script in `database/schema.sql` inside your Supabase SQL Editor to create the target table.
2. **n8n Workflow:** Import `workflows/etl-excel-to-supabase.json` into your n8n instance.
3. **Credentials:** Add your Supabase URL and API/Database credentials in n8n (never hardcode them in the Code node).
4. **Power BI Connection:** Open Power BI Desktop, select **Get Data > PostgreSQL database**, and enter your Supabase connection details to load the clean table.
