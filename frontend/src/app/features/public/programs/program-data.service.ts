import { Injectable } from '@angular/core';

export interface Course {
  code: string;
  name: string;
  credits: number;
  type: string;
}

export interface Career {
  title: string;
  salary: string;
  companies: string[];
}

export interface AdmissionScore {
  year: number;
  standard: number;
  priority: number;
  talent: number;
}

export interface ProgramDetail {
  id: string;
  name: string;
  code: string;
  icon: string;
  description: string;
  duration: string;
  tuition: string;
  totalCredits: number;
  overview: {
    knowledge: string[];
    skills: string[];
  };
  curriculum: {
    semester: string;
    courses: Course[];
  }[];
  careers: Career[];
  admissionScores: AdmissionScore[];
  admissionMethods: {
    name: string;
    description: string;
    icon: string;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class ProgramDataService {
  private programsData: { [key: string]: ProgramDetail } = {
    'cntt': {
      id: 'cntt',
      name: 'Công nghệ thông tin',
      code: '7480201',
      icon: 'computer',
      description: 'Ngành Công nghệ thông tin đào tạo kỹ sư có kiến thức sâu rộng về lập trình, phát triển phần mềm, mạng máy tính, trí tuệ nhân tạo và an toàn thông tin.',
      duration: '4 năm',
      tuition: '15 triệu/năm',
      totalCredits: 140,
      overview: {
        knowledge: [
          'Lập trình hướng đối tượng và cấu trúc dữ liệu',
          'Phát triển ứng dụng Web và Mobile',
          'Cơ sở dữ liệu và Big Data',
          'Trí tuệ nhân tạo và Machine Learning',
          'An toàn và bảo mật thông tin',
          'Mạng máy tính và IoT',
          'Cloud Computing và DevOps'
        ],
        skills: [
          'Phân tích và thiết kế hệ thống',
          'Lập trình đa nền tảng',
          'Quản lý dự án CNTT',
          'Làm việc nhóm hiệu quả',
          'Tư duy logic và giải quyết vấn đề',
          'Học hỏi công nghệ mới liên tục'
        ]
      },
      curriculum: [
        {
          semester: 'Học kỳ 1',
          courses: [
            { code: 'MATH101', name: 'Toán cao cấp 1', credits: 3, type: 'Đại cương' },
            { code: 'PHYS101', name: 'Vật lý đại cương', credits: 3, type: 'Đại cương' },
            { code: 'IT101', name: 'Nhập môn lập trình', credits: 3, type: 'Cơ sở ngành' },
            { code: 'ENG101', name: 'Tiếng Anh 1', credits: 3, type: 'Đại cương' }
          ]
        },
        {
          semester: 'Học kỳ 2',
          courses: [
            { code: 'MATH102', name: 'Toán cao cấp 2', credits: 3, type: 'Đại cương' },
            { code: 'IT102', name: 'Lập trình hướng đối tượng', credits: 4, type: 'Cơ sở ngành' },
            { code: 'IT103', name: 'Cấu trúc dữ liệu và giải thuật', credits: 4, type: 'Cơ sở ngành' },
            { code: 'ENG102', name: 'Tiếng Anh 2', credits: 3, type: 'Đại cương' }
          ]
        }
      ],
      careers: [
        {
          title: 'Lập trình viên Full-stack',
          salary: '15-30 triệu/tháng',
          companies: ['FPT Software', 'VNG', 'Tiki', 'Shopee']
        },
        {
          title: 'Kỹ sư AI/Machine Learning',
          salary: '20-40 triệu/tháng',
          companies: ['VinAI', 'Zalo AI', 'FPT AI', 'Viettel AI']
        },
        {
          title: 'DevOps Engineer',
          salary: '18-35 triệu/tháng',
          companies: ['Amazon', 'Google', 'Microsoft', 'Grab']
        }
      ],
      admissionScores: [
        { year: 2024, standard: 22.5, priority: 20.0, talent: 24.0 },
        { year: 2023, standard: 22.0, priority: 19.5, talent: 23.5 },
        { year: 2022, standard: 21.5, priority: 19.0, talent: 23.0 }
      ],
      admissionMethods: [
        {
          name: 'Xét điểm thi THPT',
          description: 'Tổ hợp: A00, A01, D01 - Điểm chuẩn 2024: 22.5/30',
          icon: 'school'
        },
        {
          name: 'Xét học bạ THPT',
          description: 'Điểm trung bình 3 năm THPT từ 7.5 trở lên',
          icon: 'menu_book'
        },
        {
          name: 'Tuyển thẳng học sinh giỏi',
          description: 'Giải cấp quốc gia, khu vực hoặc chứng chỉ quốc tế',
          icon: 'emoji_events'
        }
      ]
    },
    'ky-thuat-phan-mem': {
      id: 'ky-thuat-phan-mem',
      name: 'Kỹ thuật phần mềm',
      code: '7480103',
      icon: 'code',
      description: 'Ngành Kỹ thuật phần mềm đào tạo kỹ sư chuyên về phát triển ứng dụng, hệ thống lớn và quản lý dự án phần mềm.',
      duration: '4 năm',
      tuition: '15 triệu/năm',
      totalCredits: 140,
      overview: {
        knowledge: [
          'Phân tích và thiết kế phần mềm',
          'Kiến trúc hệ thống và microservices',
          'Phát triển phần mềm Agile/Scrum',
          'Testing và Quality Assurance',
          'DevOps và CI/CD',
          'Mobile và Web Development',
          'Cloud Computing'
        ],
        skills: [
          'Lập trình Java, C#, Python, JavaScript',
          'Thiết kế UML và Design Patterns',
          'Quản lý dự án phần mềm',
          'Code review và refactoring',
          'Làm việc nhóm Agile',
          'Problem solving và critical thinking'
        ]
      },
      curriculum: [
        {
          semester: 'Học kỳ 1',
          courses: [
            { code: 'MATH101', name: 'Toán cao cấp 1', credits: 3, type: 'Đại cương' },
            { code: 'IT101', name: 'Nhập môn lập trình', credits: 3, type: 'Cơ sở ngành' },
            { code: 'SE101', name: 'Nhập môn kỹ thuật phần mềm', credits: 3, type: 'Cơ sở ngành' },
            { code: 'ENG101', name: 'Tiếng Anh 1', credits: 3, type: 'Đại cương' }
          ]
        }
      ],
      careers: [
        {
          title: 'Software Engineer',
          salary: '15-35 triệu/tháng',
          companies: ['Google', 'Microsoft', 'Amazon', 'FPT Software']
        },
        {
          title: 'Solution Architect',
          salary: '30-60 triệu/tháng',
          companies: ['IBM', 'Oracle', 'SAP', 'Viettel']
        }
      ],
      admissionScores: [
        { year: 2024, standard: 22.0, priority: 19.5, talent: 23.5 },
        { year: 2023, standard: 21.5, priority: 19.0, talent: 23.0 },
        { year: 2022, standard: 21.0, priority: 18.5, talent: 22.5 }
      ],
      admissionMethods: [
        {
          name: 'Xét điểm thi THPT',
          description: 'Tổ hợp: A00, A01, D01 - Điểm chuẩn 2024: 22.0/30',
          icon: 'school'
        },
        {
          name: 'Xét học bạ THPT',
          description: 'Điểm trung bình 3 năm THPT từ 7.5 trở lên',
          icon: 'menu_book'
        }
      ]
    },
    'luat': {
      id: 'luat',
      name: 'Luật',
      code: '7380101',
      icon: 'gavel',
      description: 'Ngành Luật đào tạo cử nhân luật với kiến thức vững về pháp luật dân sự, hình sự, kinh tế và kỹ năng tư vấn pháp lý.',
      duration: '4 năm',
      tuition: '13 triệu/năm',
      totalCredits: 140,
      overview: {
        knowledge: [
          'Luật Dân sự và Thương mại',
          'Luật Hình sự và Tố tụng hình sự',
          'Luật Kinh tế và Doanh nghiệp',
          'Luật Lao động và An sinh xã hội',
          'Luật Hành chính và Hiến pháp',
          'Luật Quốc tế',
          'Pháp luật về Đất đai và Nhà ở'
        ],
        skills: [
          'Tư vấn pháp lý doanh nghiệp',
          'Soạn thảo hợp đồng và văn bản pháp lý',
          'Tranh tụng tại tòa án',
          'Nghiên cứu và phân tích luật',
          'Giao tiếp và thuyết trình',
          'Tư duy logic và phản biện'
        ]
      },
      curriculum: [
        {
          semester: 'Học kỳ 1',
          courses: [
            { code: 'LAW101', name: 'Nhập môn Luật học', credits: 3, type: 'Cơ sở ngành' },
            { code: 'LAW102', name: 'Lịch sử Nhà nước và Pháp luật', credits: 3, type: 'Cơ sở ngành' },
            { code: 'POL101', name: 'Triết học Mác-Lênin', credits: 3, type: 'Đại cương' },
            { code: 'ENG101', name: 'Tiếng Anh 1', credits: 3, type: 'Đại cương' }
          ]
        }
      ],
      careers: [
        {
          title: 'Luật sư',
          salary: '15-50 triệu/tháng',
          companies: ['Công ty luật TNHH', 'Văn phòng luật sư', 'Tự do']
        },
        {
          title: 'Chuyên viên pháp chế doanh nghiệp',
          salary: '12-25 triệu/tháng',
          companies: ['Vingroup', 'Viettel', 'FPT', 'Masan']
        }
      ],
      admissionScores: [
        { year: 2024, standard: 23.0, priority: 20.5, talent: 24.5 },
        { year: 2023, standard: 22.5, priority: 20.0, talent: 24.0 },
        { year: 2022, standard: 22.0, priority: 19.5, talent: 23.5 }
      ],
      admissionMethods: [
        {
          name: 'Xét điểm thi THPT',
          description: 'Tổ hợp: C00, D01, D14 - Điểm chuẩn 2024: 23.0/30',
          icon: 'school'
        },
        {
          name: 'Xét học bạ THPT',
          description: 'Điểm trung bình 3 năm THPT từ 8.0 trở lên',
          icon: 'menu_book'
        },
        {
          name: 'Tuyển thẳng',
          description: 'Học sinh giỏi cấp Tỉnh/Thành trở lên',
          icon: 'emoji_events'
        }
      ]
    }
    // TODO: Add data for remaining programs
  };

  getProgramDetail(programId: string): ProgramDetail | null {
    return this.programsData[programId] || null;
  }

  getAllProgramIds(): string[] {
    return Object.keys(this.programsData);
  }
}
