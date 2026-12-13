---
layout: page
title: About
---
{% assign career = site.data.career %}
## 안녕하세요. {{ career.profile.name_ko }}({{ career.profile.name_en }})입니다.

{{ career.profile.summary.ko }}

---

### 경력 (Experience)
{% for exp in career.experience %}
- **{{ exp.company.ko }}** ({{ exp.period.ko }})
  - {{ exp.role.ko }} · {{ exp.summary.ko }}
{% endfor %}

### 학력 및 교육 (Education)
{% for edu in career.education %}
- **{{ edu.institution.ko }}** ({{ edu.period.ko }})
  - {{ edu.degree.ko }} · **{{ edu.badge.ko }}**
{% endfor %}

### 학술 연구 & 논문 (Publications)
{% for pub in career.publications %}
- **{{ pub.title.ko }}**
  - {{ pub.venue.ko }}, {{ pub.date }} / [논문 보기]({{ pub.url }})
{% endfor %}

### 대표 수상 및 자격 (Honors & Certifications)
{% for award in career.awards %}{% if award.highlight_on_github %}
- **{{ award.title.ko }}** — {{ award.org.ko }} ({{ award.date }}){% endif %}{% endfor %}
- **자격 및 어학**: {% for cert in career.certifications %}{{ cert.title.ko }} ({{ cert.date }}){% unless forloop.last %}, {% endunless %}{% endfor %}

---

### 포트폴리오 & 이력서
대표 프로젝트 케이스 스터디와 전체 한/영 경력기술서는 아래 페이지에서 확인하실 수 있습니다.

- **[대표 프로젝트 케이스 스터디 보기](/#projects)**
- **[인터랙티브 CV 페이지 바로가기 (EN/KO 전환 · PDF 다운로드)](/cv/)**

---

### Contact
- **Email**: [{{ site.data.profile.email }}](mailto:{{ site.data.profile.email }})
- **GitHub**: [github.com/GooDongWoo]({{ site.data.profile.github }})
- **LinkedIn**: [linkedin.com/in/dongwoo-goo]({{ site.data.profile.linkedin }})
- **Solved.ac**: [solved.ac/gdw1301]({{ site.data.profile.solved_ac }})
