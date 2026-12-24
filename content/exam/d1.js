/* Kho đề thi thử (held-out) — Domain 1: Design Secure Architectures (60 câu, id bắt đầu bằng "x1-").
 * Chỉ dùng cho thi thử (window.CLF.examPool): không có trong bài học, luyện tập hay SRS, nên điểm thi phản ánh năng lực thật.
 * Trong content/tags.js các câu này có bài học = null. Cùng định dạng với content/questions/.
 * Tự viết theo Exam Guide SAA-C03 (đối chiếu 12/2026), KHÔNG sao chép đề chính thức. Chú thích sau id: task statement. */
(window.CLF = window.CLF || {}).examPool = (window.CLF.examPool || []).concat([
  {
    id: "x1-1", d: 1, lvl: 2, // 1.1
    en: "A data processing job runs as an AWS Lambda function and must write results to an Amazon DynamoDB table. A developer proposes storing an IAM user's access keys in the function's environment variables. What should a solutions architect recommend instead?",
    vi: "Một job xử lý dữ liệu chạy dưới dạng Lambda function và cần ghi kết quả vào một bảng DynamoDB. Một developer đề xuất lưu access key của IAM user trong biến môi trường của function. Solutions architect nên đề xuất gì thay thế?",
    opts: [
      ["Encrypt the access keys with AWS KMS before storing them in the environment variables", "Mã hóa access key bằng KMS trước khi lưu vào biến môi trường"],
      ["Grant the required DynamoDB permissions to the function's execution role", "Cấp quyền DynamoDB cần thiết cho execution role của function"],
      ["Store the access keys in the function's deployment package", "Lưu access key trong deployment package của function"],
      ["Create a resource-based policy on the Lambda function that allows DynamoDB to invoke it", "Tạo resource-based policy trên Lambda function cho phép DynamoDB gọi nó"],
    ],
    ans: [1],
    exp: "Workload trên AWS dùng IAM role. Lambda nhận credential tạm thời của execution role, không cần access key nào.",
    why: [
      "Sai: vẫn là credential dài hạn phải quản lý và xoay vòng, chỉ thêm một lớp mã hóa.",
      "Đúng: execution role cấp credential tạm thời tự xoay vòng với đúng quyền cần.",
      "Sai: access key trong package lộ cho bất kỳ ai tải được code.",
      "Sai: policy này quyết định ai gọi được function, không cho function quyền ghi DynamoDB.",
    ],
  },
  {
    id: "x1-2", d: 1, lvl: 2, // 1.1
    en: "An IAM user belongs to a group whose policy allows ec2:StopInstances on all instances. An SCP attached to the account's OU denies ec2:StopInstances for instances tagged env=prod. The user tries to stop a production instance. What is the result?",
    vi: "Một IAM user thuộc group có policy cho phép ec2:StopInstances trên mọi instance. Một SCP gắn vào OU của account Deny ec2:StopInstances với instance có tag env=prod. User thử stop một instance production. Kết quả là gì?",
    opts: [
      ["Allowed, because group policies override SCPs", "Được phép, vì policy của group ghi đè SCP"],
      ["Allowed, because SCPs apply only to the root user", "Được phép, vì SCP chỉ áp cho root user"],
      ["Denied, because the SCP explicitly denies the action", "Bị từ chối, vì SCP Deny rõ ràng action này"],
      ["Denied, because IAM groups cannot grant EC2 permissions", "Bị từ chối, vì IAM group không cấp được quyền EC2"],
    ],
    ans: [2],
    exp: "Action phải được cả SCP lẫn identity-based policy cho phép; explicit Deny trong SCP ghi đè Allow của IAM.",
    why: [
      "Sai: không policy nào trong account ghi đè được SCP.",
      "Sai: SCP áp cho mọi user và role của member account, gồm cả root user.",
      "Đúng: explicit Deny ở SCP thắng Allow trong policy của group.",
      "Sai: group gắn được policy cho bất kỳ dịch vụ nào; lý do từ chối là SCP.",
    ],
  },
  {
    id: "x1-3", d: 1, lvl: 2, // 1.1
    en: "A company acquires a smaller company that has its own AWS Organizations organization and identity provider. During the transition, analysts from the acquired company need read-only access to one S3 bucket in the parent company's account. Which solution provides this access with the LEAST administrative effort and without long-term credentials?",
    vi: "Một công ty mua lại một công ty nhỏ hơn vốn có organization và identity provider riêng. Trong giai đoạn chuyển tiếp, các analyst của công ty được mua cần quyền chỉ đọc một S3 bucket ở account của công ty mẹ. Giải pháp nào cấp quyền này với ít công quản trị nhất và không dùng credential dài hạn?",
    opts: [
      ["Create IAM users in the parent company's account for each analyst", "Tạo IAM user ở account công ty mẹ cho từng analyst"],
      ["Make the bucket public for the duration of the transition", "Để bucket public trong thời gian chuyển tiếp"],
      ["Copy the bucket contents to the acquired company every night", "Copy nội dung bucket sang công ty được mua mỗi đêm"],
      ["Add a bucket policy that grants read access to a role in the acquired company's account that the analysts already use", "Thêm bucket policy cấp quyền đọc cho một role ở account công ty được mua mà analyst đang dùng"],
    ],
    ans: [3],
    exp: "Cross-account tới S3 mà không tạo danh tính mới → resource-based policy (bucket policy) cấp cho role sẵn có ở account kia.",
    why: [
      "Sai: tạo thêm danh tính và credential dài hạn phải quản lý, thu hồi.",
      "Sai: lộ dữ liệu cho cả internet.",
      "Sai: nhân đôi dữ liệu và phải vận hành job đồng bộ.",
      "Đúng: analyst dùng tiếp role và credential tạm thời của mình, chỉ cần thêm một câu bucket policy và quyền ở phía role.",
    ],
  },
  {
    id: "x1-4", d: 1, lvl: 2, // 1.1
    en: "A company wants to detect IAM roles and users that have permissions they have not used for 90 days across all accounts in its organization. Which solution provides this with the LEAST effort?",
    vi: "Một công ty muốn phát hiện IAM role và user có quyền không dùng trong 90 ngày trên mọi account của organization. Giải pháp nào cho kết quả với ít công sức nhất?",
    opts: [
      ["Create an IAM Access Analyzer unused access analyzer for the organization", "Tạo unused access analyzer của IAM Access Analyzer cho organization"],
      ["Enable Amazon GuardDuty in all accounts", "Bật Amazon GuardDuty ở mọi account"],
      ["Download the IAM credential report from each account every week and compare the results", "Tải IAM credential report từ từng account mỗi tuần rồi so sánh kết quả"],
      ["Enable AWS Shield Advanced for the organization", "Bật AWS Shield Advanced cho organization"],
    ],
    ans: [0],
    exp: "IAM Access Analyzer có unused access analyzer giúp xác định quyền truy cập không dùng trong organization và các account.",
    why: [
      "Đúng: analyzer loại unused access báo role, key và quyền không dùng trên toàn organization.",
      "Sai: GuardDuty phát hiện mối đe dọa, không báo quyền thừa.",
      "Sai: credential report chỉ có trạng thái credential, không có quyền nào không dùng, và phải làm thủ công từng account.",
      "Sai: Shield Advanced chống DDoS.",
    ],
  },
  {
    id: "x1-5", d: 1, lvl: 2, // 1.1
    en: "A solutions architect is designing access for a team of 12 database administrators who all need the same permissions. Administrators join and leave the team regularly. The company still uses IAM users for this team. Which approach follows AWS best practices? (Choose TWO.)",
    vi: "Solutions architect thiết kế quyền truy cập cho một đội 12 database administrator cần cùng một bộ quyền. Thành viên vào ra đội thường xuyên. Công ty vẫn dùng IAM user cho đội này. Cách nào đúng best practice của AWS? (Chọn 2.)",
    opts: [
      ["Attach the permissions policy to an IAM group and add the administrators to the group", "Gắn permissions policy vào một IAM group và thêm các administrator vào group"],
      ["Attach an inline policy separately to each administrator's IAM user", "Gắn inline policy riêng cho IAM user của từng administrator"],
      ["Require MFA for the administrators' IAM users", "Bắt buộc MFA cho IAM user của các administrator"],
      ["Let the administrators share one IAM user to reduce the number of credentials", "Cho các administrator dùng chung một IAM user để giảm số credential"],
      ["Grant the AdministratorAccess policy so that no permission is ever missing", "Cấp policy AdministratorAccess để không bao giờ thiếu quyền"],
    ],
    ans: [0, 2],
    exp: "Quản lý quyền theo group để thêm bớt người dễ dàng; với IAM user thì bắt buộc MFA. Không dùng chung user, không cấp quyền thừa.",
    why: [
      "Đúng: thêm hoặc gỡ người khỏi group là đủ, quyền nhất quán cho cả đội.",
      "Sai: 12 inline policy giống nhau khó bảo trì và dễ lệch.",
      "Đúng: MFA là best practice khi buộc phải có IAM user.",
      "Sai: dùng chung user làm mất khả năng truy vết từng người.",
      "Sai: trái nguyên tắc least privilege.",
    ],
  },
  {
    id: "x1-6", d: 1, lvl: 2, // 1.1
    en: "A company's developers assume a role named DevRole. The security team wants one developer's session to have fewer permissions than DevRole for a single risky maintenance task, without creating a new role. Which feature should be used?",
    vi: "Developer của một công ty assume role tên DevRole. Đội bảo mật muốn phiên của một developer có ít quyền hơn DevRole cho một tác vụ bảo trì rủi ro, mà không tạo role mới. Nên dùng tính năng nào?",
    opts: [
      ["A service-linked role", "Service-linked role"],
      ["A session policy passed when the role is assumed", "Session policy truyền vào khi assume role"],
      ["A resource control policy that is attached to the developer's account", "Resource control policy gắn vào account của developer"],
      ["An IAM group", "IAM group"],
    ],
    ans: [1],
    exp: "Session policy truyền vào lời gọi AssumeRole để thu hẹp quyền của riêng phiên đó; quyền thực tế là giao giữa policy của role và session policy.",
    why: [
      "Sai: service-linked role dành cho AWS service, không dành cho người dùng.",
      "Đúng: session policy giới hạn quyền của một phiên mà không cần role mới.",
      "Sai: RCP đặt trần cho tài nguyên ở mức organization, không cho một phiên.",
      "Sai: role không thể là thành viên của IAM group.",
    ],
  },
  {
    id: "x1-7", d: 1, lvl: 2, // 1.1
    en: "A company uses AWS Control Tower. A team asks for a new AWS account for a short project. The account must have the company's standard guardrails, logging, and single sign-on from the first day. What is the MOST efficient way to provide the account?",
    vi: "Một công ty dùng AWS Control Tower. Một đội xin AWS account mới cho một dự án ngắn. Account phải có sẵn guardrail, log và single sign-on chuẩn của công ty ngay từ ngày đầu. Cách hiệu quả nhất để cung cấp account là gì?",
    opts: [
      ["Create a standalone account and invite it to the organization later", "Tạo account độc lập rồi mời vào organization sau"],
      ["Create the account with the AWS CLI and configure each service manually", "Tạo account bằng AWS CLI rồi cấu hình thủ công từng dịch vụ"],
      ["Provision the account through Account Factory", "Tạo account qua Account Factory"],
      ["Give the team a new VPC in an existing production account", "Cấp cho đội một VPC mới trong account production sẵn có"],
    ],
    ans: [2],
    exp: "Account Factory của Control Tower tạo account theo mẫu đã cấu hình và tự áp control, policy của landing zone.",
    why: [
      "Sai: account độc lập chưa có guardrail và log chuẩn cho tới khi được enroll.",
      "Sai: cấu hình thủ công chậm và dễ lệch baseline.",
      "Đúng: Account Factory chuẩn hóa việc tạo account với cấu hình đã duyệt.",
      "Sai: dùng chung account production làm mất ranh giới cô lập.",
    ],
  },
  {
    id: "x1-8", d: 1, lvl: 2, // 1.1
    en: "A company's administrator in a member account has the AdministratorAccess policy. The administrator cannot create resources in the eu-central-1 Region but can create them in ap-southeast-1. No IAM policy in the account mentions Regions. What is the MOST likely explanation?",
    vi: "Một quản trị viên ở member account có policy AdministratorAccess. Người này không tạo được tài nguyên ở Region eu-central-1 nhưng tạo được ở ap-southeast-1. Không IAM policy nào trong account nhắc tới Region. Giải thích có khả năng nhất là gì?",
    opts: [
      ["The administrator's password has expired in eu-central-1", "Mật khẩu của quản trị viên đã hết hạn ở eu-central-1"],
      ["IAM policies must be created separately in each Region", "IAM policy phải được tạo riêng ở từng Region"],
      ["AdministratorAccess applies only to the Region where the IAM user was originally created", "AdministratorAccess chỉ áp cho Region nơi IAM user được tạo ban đầu"],
      ["An SCP attached to the account or a parent OU denies actions in that Region", "Một SCP gắn vào account hoặc OU cha Deny action ở Region đó"],
    ],
    ans: [3],
    exp: "Admin của member account bị chặn mà IAM không giải thích được → SCP. SCP thường dùng aws:RequestedRegion để chặn Region.",
    why: [
      "Sai: IAM là dịch vụ global, mật khẩu không theo Region.",
      "Sai: IAM policy là global, không tạo theo Region.",
      "Sai: AdministratorAccess cho phép mọi action ở mọi Region.",
      "Đúng: SCP đặt trần cho cả account và ghi đè AdministratorAccess.",
    ],
  },
  {
    id: "x1-9", d: 1, lvl: 2, // 1.1
    en: "A company runs Amazon FSx for Windows File Server and needs its users to authenticate with the same identities they use on premises. The on-premises Active Directory must remain the source of truth, and users must also be able to use AWS-hosted Windows applications that require a domain in AWS. Which solution meets these requirements?",
    vi: "Một công ty chạy Amazon FSx for Windows File Server và cần người dùng xác thực bằng chính danh tính đang dùng ở on-premises. Active Directory on-premises vẫn là nguồn chuẩn, và người dùng còn phải dùng được ứng dụng Windows trên AWS vốn cần một domain trên AWS. Giải pháp nào đáp ứng?",
    opts: [
      ["AWS Managed Microsoft AD with a trust to the on-premises Active Directory", "AWS Managed Microsoft AD có trust với Active Directory on-premises"],
      ["Simple AD with manually duplicated user accounts", "Simple AD với tài khoản người dùng nhân đôi thủ công"],
      ["An Amazon Cognito user pool that is federated with the on-premises Active Directory", "Cognito user pool federate với Active Directory on-premises"],
      ["IAM users with the same names as the on-premises users", "IAM user trùng tên với user on-premises"],
    ],
    ans: [0],
    exp: "Cần domain AD thật trên AWS và dùng danh tính on-premises → AWS Managed Microsoft AD + trust.",
    why: [
      "Đúng: cung cấp domain AD trên AWS, trust cho phép dùng credential từ AD on-premises.",
      "Sai: Simple AD không hỗ trợ trust, và nhân đôi tài khoản trái yêu cầu một nguồn chuẩn.",
      "Sai: Cognito không cung cấp domain Active Directory cho workload Windows.",
      "Sai: IAM user không dùng để đăng nhập domain Windows.",
    ],
  },
  {
    id: "x1-10", d: 1, lvl: 2, // 1.1
    en: "A company's security team in a central account must investigate resources in 25 workload accounts. Investigators sign in once and then need read-only access to any workload account. Which design is the MOST scalable?",
    vi: "Đội bảo mật của một công ty ở account trung tâm cần điều tra tài nguyên ở 25 account workload. Điều tra viên đăng nhập một lần rồi cần quyền chỉ đọc vào bất kỳ account workload nào. Thiết kế nào mở rộng tốt nhất?",
    opts: [
      ["Create an IAM user for each investigator in each of the 25 accounts", "Tạo IAM user cho từng điều tra viên ở cả 25 account"],
      ["Assign the investigators' group a read-only permission set for the workload accounts in IAM Identity Center", "Gán group của điều tra viên một permission set chỉ đọc cho các account workload trong IAM Identity Center"],
      ["Share the root user credentials of each workload account with the security team", "Chia sẻ credential root của từng account workload cho đội bảo mật"],
      ["Create one IAM user in the central account and embed its access keys in a shared script", "Tạo một IAM user ở account trung tâm và nhúng access key vào script dùng chung"],
    ],
    ans: [1],
    exp: "Một lần đăng nhập, nhiều account, quyền thống nhất → IAM Identity Center với permission set gán cho group.",
    why: [
      "Sai: số user bằng số người nhân 25, credential dài hạn, không mở rộng được.",
      "Đúng: một permission set triển khai thành role ở mọi account, quản lý theo group.",
      "Sai: dùng chung root là vi phạm nghiêm trọng best practice.",
      "Sai: access key dùng chung là credential dài hạn, không truy vết được từng người.",
    ],
  },
  {
    id: "x1-11", d: 1, lvl: 2, // 1.1
    en: "A company wants to make sure that S3 buckets in its organization can be accessed only by principals that belong to the organization, even if a bucket policy accidentally grants access to an external account. The control must be applied centrally to resources. Which feature of AWS Organizations is designed for this?",
    vi: "Một công ty muốn bảo đảm S3 bucket trong organization chỉ được truy cập bởi principal thuộc organization, kể cả khi bucket policy lỡ cấp quyền cho account bên ngoài. Control phải được áp tập trung lên tài nguyên. Tính năng nào của AWS Organizations được thiết kế cho việc này?",
    opts: [
      ["Consolidated billing with cost allocation tags", "Consolidated billing kèm cost allocation tag"],
      ["Tag policies", "Tag policy"],
      ["Resource control policies (RCPs)", "Resource control policy (RCP)"],
      ["Backup policies", "Backup policy"],
    ],
    ans: [2],
    exp: "SCP đặt trần cho principal trong organization; RCP đặt quyền tối đa cho tài nguyên trong organization, kể cả với principal bên ngoài.",
    why: [
      "Sai: consolidated billing gộp hóa đơn, không kiểm soát truy cập.",
      "Sai: tag policy chuẩn hóa tag, không giới hạn ai truy cập tài nguyên.",
      "Đúng: RCP kiểm soát tập trung quyền tối đa trên tài nguyên của organization.",
      "Sai: backup policy định nghĩa kế hoạch sao lưu.",
    ],
  },
  {
    id: "x1-12", d: 1, lvl: 2, // 1.1
    en: "A user in account A assumes a role in account B to administer resources there. While using the role, the user tries to read an S3 bucket in account A that the user's own IAM policy allows. The request is denied. Why?",
    vi: "Một user ở account A assume role ở account B để quản trị tài nguyên tại đó. Khi đang dùng role, user thử đọc một S3 bucket ở account A mà IAM policy của chính user cho phép. Request bị từ chối. Vì sao?",
    opts: [
      ["S3 buckets cannot be read with temporary credentials", "S3 bucket không đọc được bằng credential tạm thời"],
      ["The user must enable MFA to read the bucket", "User phải bật MFA để đọc bucket"],
      ["The bucket must be in the same Region as the role", "Bucket phải cùng Region với role"],
      ["While the role is assumed, the user has only the role's permissions, not the user's original permissions", "Khi đang assume role, user chỉ có quyền của role, không còn quyền gốc"],
    ],
    ans: [3],
    exp: "Assume role là tạm bỏ quyền gốc để nhận quyền của role. Muốn giữ quyền gốc khi truy cập tài nguyên account khác thì dùng resource-based policy.",
    why: [
      "Sai: credential tạm thời dùng được với S3 như mọi dịch vụ.",
      "Sai: không có dữ kiện nào yêu cầu MFA; nguyên nhân là mất quyền gốc.",
      "Sai: role là global, không gắn với Region.",
      "Đúng: phiên của role chỉ mang quyền của role, và role ở B không có quyền với bucket ở A.",
    ],
  },
  {
    id: "x1-13", d: 1, lvl: 2, // 1.1
    en: "A company is reviewing responsibilities under the AWS shared responsibility model for an application that uses Amazon EC2, Amazon S3, and AWS Lambda. Which tasks are the company's responsibility? (Choose TWO.)",
    vi: "Một công ty rà soát trách nhiệm theo shared responsibility model cho ứng dụng dùng EC2, S3 và Lambda. Việc nào thuộc trách nhiệm của công ty? (Chọn 2.)",
    opts: [
      ["Patching the guest operating system of the EC2 instances", "Vá hệ điều hành của các EC2 instance"],
      ["Patching the infrastructure that runs Lambda functions", "Vá hạ tầng chạy Lambda function"],
      ["Decommissioning storage devices in AWS data centers", "Hủy thiết bị lưu trữ trong data center của AWS"],
      ["Configuring S3 bucket policies and encryption settings", "Cấu hình bucket policy và thiết lập mã hóa của S3"],
      ["Maintaining the hypervisor of the EC2 hosts", "Bảo trì hypervisor của các máy chủ EC2"],
    ],
    ans: [0, 3],
    exp: "Khách hàng lo bảo mật trong cloud: OS của EC2, cấu hình truy cập và mã hóa dữ liệu. AWS lo hạ tầng vật lý, hypervisor và nền tảng của dịch vụ managed.",
    why: [
      "Đúng: với EC2, khách hàng tự vá hệ điều hành.",
      "Sai: nền tảng chạy Lambda do AWS vận hành và vá.",
      "Sai: xử lý thiết bị vật lý là việc của AWS.",
      "Đúng: quyền truy cập và mã hóa dữ liệu luôn do khách hàng cấu hình.",
      "Sai: hypervisor thuộc phần bảo mật của cloud do AWS lo.",
    ],
  },
  {
    id: "x1-14", d: 1, lvl: 2, // 1.1
    en: "A company's Kubernetes pods on Amazon EKS need to read from an Amazon SQS queue. The company wants each application to have only its own permissions instead of sharing the worker node's instance role. Which approach meets this requirement?",
    vi: "Các pod Kubernetes của một công ty trên Amazon EKS cần đọc từ một SQS queue. Công ty muốn mỗi ứng dụng chỉ có quyền của riêng nó thay vì dùng chung instance role của worker node. Cách nào đáp ứng?",
    opts: [
      ["Associate an IAM role with the application's Kubernetes service account", "Gắn một IAM role với Kubernetes service account của ứng dụng"],
      ["Add all permissions for all applications to the IAM role of the worker node instances", "Thêm mọi quyền của mọi ứng dụng vào IAM role của các instance worker node"],
      ["Store IAM user access keys in a Kubernetes ConfigMap", "Lưu access key của IAM user trong Kubernetes ConfigMap"],
      ["Make the SQS queue publicly accessible", "Cho SQS queue truy cập public"],
    ],
    ans: [0],
    exp: "Quyền theo từng pod trên EKS → gắn IAM role với service account (IAM roles for service accounts hoặc EKS Pod Identity), pod nhận credential tạm thời của role riêng.",
    why: [
      "Đúng: mỗi ứng dụng có role riêng qua service account, đúng least privilege.",
      "Sai: mọi pod trên node đều thừa hưởng toàn bộ quyền, trái least privilege.",
      "Sai: access key dài hạn trong ConfigMap dễ lộ và không xoay vòng.",
      "Sai: queue public cho cả internet đọc message.",
    ],
  },
  {
    id: "x1-15", d: 1, lvl: 2, // 1.1
    en: "A company must keep customer data inside the country where its only approved AWS Region is located. The workload must also be highly available. Which combination of actions meets these requirements? (Choose TWO.)",
    vi: "Một công ty phải giữ dữ liệu khách hàng trong quốc gia nơi có Region AWS duy nhất được phê duyệt. Workload cũng phải có tính sẵn sàng cao. Tổ hợp hành động nào đáp ứng các yêu cầu này? (Chọn 2.)",
    opts: [
      ["Use an SCP that denies requests to Regions other than the approved Region", "Dùng SCP Deny request tới các Region khác Region được duyệt"],
      ["Enable S3 Transfer Acceleration on all buckets", "Bật S3 Transfer Acceleration cho mọi bucket"],
      ["Deploy resources in multiple Availability Zones of the approved Region for high availability", "Triển khai tài nguyên trên nhiều AZ của Region được duyệt để có high availability"],
      ["Configure S3 Cross-Region Replication to the nearest Region in another country", "Cấu hình S3 Cross-Region Replication sang Region gần nhất ở nước khác"],
      ["Create global tables that replicate to all Regions", "Tạo global tables nhân bản sang mọi Region"],
    ],
    ans: [0, 2],
    exp: "Dữ liệu ở Region nào nằm yên ở đó trừ khi bạn sao chép đi. SCP chặn Region khác để ép; nhiều AZ trong cùng Region cho HA mà dữ liệu không rời Region.",
    why: [
      "Đúng: SCP ngăn tạo tài nguyên và sao chép dữ liệu sang Region khác.",
      "Sai: Transfer Acceleration chỉ tăng tốc upload, không liên quan nơi lưu.",
      "Đúng: các AZ thuộc cùng Region nên vẫn đáp ứng data residency và có tính sẵn sàng cao.",
      "Sai: CRR đưa dữ liệu sang nước khác, vi phạm yêu cầu.",
      "Sai: global tables sao chép dữ liệu ra ngoài Region được duyệt.",
    ],
  },
  {
    id: "x1-16", d: 1, lvl: 2, // 1.1
    en: "A company uses AWS Control Tower and wants to stop noncompliant resources from being created through AWS CloudFormation, for example an RDS DB instance without encryption. The check must happen before the resource is provisioned. Which type of control should be used?",
    vi: "Một công ty dùng AWS Control Tower và muốn chặn tài nguyên không tuân thủ được tạo qua CloudFormation, ví dụ RDS DB instance không mã hóa. Việc kiểm tra phải diễn ra trước khi tài nguyên được tạo. Nên dùng loại control nào?",
    opts: [
      ["Detective controls", "Detective control"],
      ["Proactive controls", "Proactive control"],
      ["Amazon GuardDuty findings", "Finding của Amazon GuardDuty"],
      ["AWS Budgets actions", "AWS Budgets action"],
    ],
    ans: [1],
    exp: "Kiểm tra tài nguyên trước khi tạo qua CloudFormation → proactive control (triển khai bằng CloudFormation hooks).",
    why: [
      "Sai: detective control dùng Config rules, phát hiện sau khi tài nguyên đã tồn tại.",
      "Đúng: proactive control kiểm tra cấu hình tài nguyên trước khi provision và từ chối nếu không đạt.",
      "Sai: GuardDuty phát hiện mối đe dọa, không kiểm tra template.",
      "Sai: Budgets action phản ứng theo chi phí, không theo cấu hình bảo mật.",
    ],
  },
  {
    id: "x1-17", d: 1, lvl: 2, // 1.1
    en: "A company has a single AWS account and a SAML 2.0 identity provider. Auditors must sign in to the AWS Management Console with corporate credentials and receive read-only access. The company does not use AWS Organizations. Which solution meets these requirements?",
    vi: "Một công ty có một AWS account và một identity provider SAML 2.0. Kiểm toán viên phải đăng nhập AWS Management Console bằng credential công ty và nhận quyền chỉ đọc. Công ty không dùng AWS Organizations. Giải pháp nào đáp ứng?",
    opts: [
      ["Create an Amazon Cognito identity pool for the auditors", "Tạo Cognito identity pool cho kiểm toán viên"],
      ["Create IAM users for the auditors with the same passwords as their corporate accounts", "Tạo IAM user cho kiểm toán viên với mật khẩu giống tài khoản công ty"],
      ["Create a SAML identity provider in IAM and a read-only role that trusts it", "Tạo SAML identity provider trong IAM và một role chỉ đọc trust nó"],
      ["Create a customer managed KMS key for each auditor", "Tạo customer managed KMS key cho từng kiểm toán viên"],
    ],
    ans: [2],
    exp: "Federation SAML 2.0 vào console: tạo IAM SAML identity provider và role có trust policy cho IdP; người dùng nhận credential tạm thời qua AssumeRoleWithSAML.",
    why: [
      "Sai: identity pool cấp credential cho người dùng ứng dụng, không phải luồng đăng nhập console cho nhân viên.",
      "Sai: nhân đôi danh tính và mật khẩu, không phải dùng credential công ty thật sự.",
      "Đúng: federation SAML cho đăng nhập console bằng danh tính công ty, không cần IAM user.",
      "Sai: KMS key không liên quan tới đăng nhập.",
    ],
  },
  {
    id: "x1-18", d: 1, lvl: 2, // 1.1
    en: "A company wants every new member account in its organization to be created without usable root user credentials, and wants to manage the few root-only tasks from a central place. Which statement describes the correct approach?",
    vi: "Một công ty muốn mọi member account mới trong organization được tạo ra mà không có credential root dùng được, và muốn làm số ít việc chỉ root làm được từ một nơi tập trung. Phát biểu nào mô tả đúng cách làm?",
    opts: [
      ["Create an SCP that grants root permissions to the management account", "Tạo SCP cấp quyền root cho management account"],
      ["Create root access keys in each account and store them centrally", "Tạo root access key ở từng account và lưu tập trung"],
      ["Attach a permissions boundary to each root user", "Gắn permissions boundary cho từng root user"],
      ["Enable centralized root access in AWS Organizations; new member accounts then have no root user credentials by default", "Bật quản lý root tập trung trong AWS Organizations; member account mới khi đó mặc định không có credential root"],
    ],
    ans: [3],
    exp: "Với quản lý root tập trung, account mới tạo trong Organizations mặc định không có credential root, và tác vụ đặc quyền thực hiện từ management account hoặc delegated administrator.",
    why: [
      "Sai: SCP không cấp quyền.",
      "Sai: root access key là thứ không nên tạo.",
      "Sai: permissions boundary không gắn được cho root user.",
      "Đúng: đây là tính năng quản lý root tập trung của IAM và Organizations.",
    ],
  },
  {
    id: "x1-19", d: 1, lvl: 2, // 1.1
    en: "A company's IAM policy allows developers to manage EC2 instances. The company wants developers to be able to stop and start only instances whose Owner tag matches their own user name, with a single policy for all developers. Which policy element makes this possible?",
    vi: "IAM policy của công ty cho developer quản lý EC2 instance. Công ty muốn developer chỉ stop và start được instance có tag Owner trùng tên user của chính họ, bằng một policy chung cho mọi developer. Phần tử policy nào làm được điều này?",
    opts: [
      ["A Condition that compares the instance's Owner tag with the aws:username policy variable", "Condition so sánh tag Owner của instance với biến policy aws:username"],
      ["A NotAction element that lists all EC2 actions", "Phần tử NotAction liệt kê mọi action của EC2"],
      ["A Principal element that lists every developer", "Phần tử Principal liệt kê mọi developer"],
      ["A Resource element with a wildcard for all instances", "Phần tử Resource dùng wildcard cho mọi instance"],
    ],
    ans: [0],
    exp: "Dùng Condition với ec2:ResourceTag/Owner và biến ${aws:username}: một policy tự áp theo từng người gọi.",
    why: [
      "Đúng: biến policy được thay bằng tên người gọi lúc đánh giá, nên một policy dùng cho tất cả.",
      "Sai: NotAction loại trừ action, không lọc theo chủ sở hữu instance.",
      "Sai: identity-based policy không có phần tử Principal.",
      "Sai: wildcard cho phép mọi instance, đúng điều cần tránh.",
    ],
  },
  {
    id: "x1-20", d: 1, lvl: 2, // 1.1
    en: "A company shares AWS License Manager configurations and a set of prefix lists from a central account with every account in a specific OU. New accounts added to the OU must receive the shares automatically. Which solution meets these requirements?",
    vi: "Một công ty chia sẻ cấu hình AWS License Manager và một số prefix list từ account trung tâm cho mọi account trong một OU cụ thể. Account mới thêm vào OU phải tự nhận được phần chia sẻ. Giải pháp nào đáp ứng?",
    opts: [
      ["Email the configuration to each new account owner", "Gửi cấu hình qua email cho chủ từng account mới"],
      ["Create a resource share in AWS RAM with the OU as the principal", "Tạo resource share trong AWS RAM với principal là OU"],
      ["Create a VPC peering connection with each account", "Tạo VPC peering với từng account"],
      ["Create an IAM user in the central account for each account in the OU", "Tạo IAM user ở account trung tâm cho từng account trong OU"],
    ],
    ans: [1],
    exp: "AWS RAM chia sẻ được cho cả OU; account thuộc OU, kể cả account thêm sau, đều thấy tài nguyên mà không cần lời mời.",
    why: [
      "Sai: thủ công và phải tạo lại tài nguyên ở từng account.",
      "Đúng: chia sẻ theo OU tự bao gồm account mới của OU.",
      "Sai: peering nối mạng VPC, không chia sẻ cấu hình license hay prefix list.",
      "Sai: tạo credential dài hạn và không làm tài nguyên hiện ra ở account kia.",
    ],
  },
  {
    id: "x1-21", d: 1, lvl: 2, // 1.1
    en: "A consulting firm manages AWS environments for 40 clients. Each client has created a role for the firm in its own account. The firm's engineers must be able to access client accounts without the firm holding any client credentials. Which design should the firm use?",
    vi: "Một công ty tư vấn quản lý môi trường AWS cho 40 khách hàng. Mỗi khách đã tạo một role cho công ty tư vấn trong account của mình. Kỹ sư của công ty tư vấn phải vào được account khách mà công ty không giữ credential nào của khách. Công ty nên dùng thiết kế nào?",
    opts: [
      ["Ask each client for an IAM user and keep the access keys in a spreadsheet", "Xin mỗi khách một IAM user và giữ access key trong bảng tính"],
      ["Ask each client to add the firm's engineers to the client's IAM groups", "Nhờ mỗi khách thêm kỹ sư của công ty vào IAM group của khách"],
      ["Let engineers authenticate in the firm's own account and call sts:AssumeRole on the client roles with the client's external ID", "Cho kỹ sư xác thực ở account của công ty rồi gọi sts:AssumeRole vào role của khách kèm external ID của khách"],
      ["Ask each client to share its root user password", "Xin mỗi khách chia sẻ mật khẩu root"],
    ],
    ans: [2],
    exp: "Truy cập account của khách hàng → cross-account role + STS, kèm external ID vì công ty phục vụ nhiều khách. Không ai phải giữ credential dài hạn của bên kia.",
    why: [
      "Sai: 40 bộ access key dài hạn trong bảng tính là rủi ro lớn.",
      "Sai: IAM group chỉ chứa IAM user của chính account đó.",
      "Đúng: kỹ sư dùng danh tính của công ty mình và nhận credential tạm thời ở account khách.",
      "Sai: chia sẻ root vi phạm mọi best practice.",
    ],
  },
  {
    id: "x1-22", d: 1, lvl: 2, // 1.2
    en: "A company runs an internal API on EC2 instances in private subnets. The instances must pull container images from Amazon ECR and send logs to Amazon CloudWatch Logs. The VPC has no NAT gateway, and the security team does not allow one. Which solution meets these requirements?",
    vi: "Một công ty chạy API nội bộ trên EC2 ở private subnet. Instance cần kéo container image từ Amazon ECR và gửi log tới CloudWatch Logs. VPC không có NAT gateway và đội bảo mật không cho phép dùng. Giải pháp nào đáp ứng?",
    opts: [
      ["Assign public IP addresses to the instances", "Gán IP public cho instance"],
      ["Create a gateway VPC endpoint for Amazon ECR and CloudWatch Logs", "Tạo gateway VPC endpoint cho ECR và CloudWatch Logs"],
      ["Create a VPC peering connection to the ECR service", "Tạo VPC peering tới dịch vụ ECR"],
      ["Create interface VPC endpoints for Amazon ECR and CloudWatch Logs, and a gateway endpoint for Amazon S3", "Tạo interface VPC endpoint cho ECR và CloudWatch Logs, cùng gateway endpoint cho S3"],
    ],
    ans: [3],
    exp: "Không NAT, không internet → VPC endpoint. ECR và CloudWatch Logs dùng interface endpoint; ECR lưu layer của image trên S3 nên cần thêm endpoint cho S3.",
    why: [
      "Sai: instance ở private subnet không có route ra internet gateway, và IP public trái thiết kế riêng tư.",
      "Sai: gateway endpoint chỉ có cho S3 và DynamoDB.",
      "Sai: không peering được với dịch vụ AWS.",
      "Đúng: interface endpoint cho hai dịch vụ và gateway endpoint cho S3 phục vụ việc tải layer.",
    ],
  },
  {
    id: "x1-23", d: 1, lvl: 2, // 1.2
    en: "A company exposes a public REST API through Amazon API Gateway. The API must be protected against common web exploits and must limit each client IP address to a maximum request rate. Which solution meets these requirements with the LEAST operational overhead?",
    vi: "Một công ty phơi REST API công khai qua Amazon API Gateway. API phải được bảo vệ trước các kiểu khai thác web phổ biến và phải giới hạn tốc độ request tối đa của mỗi IP client. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Attach an AWS WAF web ACL with AWS managed rules and a rate-based rule to the API stage", "Gắn web ACL của AWS WAF có AWS managed rules và một rate-based rule vào stage của API"],
      ["Write a Lambda authorizer that counts the requests of each client in an Amazon DynamoDB table", "Viết Lambda authorizer đếm request của từng client trong bảng DynamoDB"],
      ["Deploy a fleet of EC2 reverse proxies with open-source firewall software", "Triển khai một đội EC2 reverse proxy với phần mềm firewall mã nguồn mở"],
      ["Place the API behind a Network Load Balancer with a network ACL", "Đặt API sau Network Load Balancer kèm network ACL"],
    ],
    ans: [0],
    exp: "WAF gắn được vào API Gateway REST API; managed rules chặn khai thác phổ biến, rate-based rule giới hạn theo IP.",
    why: [
      "Đúng: dịch vụ managed, đáp ứng cả hai yêu cầu chỉ bằng cấu hình.",
      "Sai: phải tự viết, bảo trì logic đếm và không chặn được khai thác web.",
      "Sai: tự vận hành proxy và rule là nhiều công nhất.",
      "Sai: NACL không đọc nội dung HTTP và không giới hạn tốc độ.",
    ],
  },
  {
    id: "x1-24", d: 1, lvl: 2, // 1.2
    en: "A solutions architect is securing a VPC that hosts a web tier and a database tier. Which measures follow the principle of defense in depth? (Choose TWO.)",
    vi: "Solutions architect bảo mật một VPC chứa tầng web và tầng database. Biện pháp nào đúng nguyên tắc defense in depth? (Chọn 2.)",
    opts: [
      ["Allow all traffic in the database security group so that troubleshooting is easier", "Cho phép mọi lưu lượng trong security group của database để dễ xử lý sự cố"],
      ["Place the database in private subnets with no route to an internet gateway", "Đặt database ở private subnet không có route tới internet gateway"],
      ["Use the same security group for the web tier and the database tier", "Dùng chung một security group cho tầng web và tầng database"],
      ["Allow the database port only from the web tier's security group", "Chỉ cho cổng database từ security group của tầng web"],
      ["Assign Elastic IP addresses to the database instances for administration", "Gán Elastic IP cho instance database để quản trị"],
    ],
    ans: [1, 3],
    exp: "Nhiều lớp phòng thủ: cô lập ở tầng mạng (private subnet) và giới hạn ở tầng tài nguyên (security group chỉ nhận từ tầng web).",
    why: [
      "Sai: mở mọi lưu lượng xóa bỏ lớp bảo vệ ở mức tài nguyên.",
      "Đúng: không có đường từ internet tới database.",
      "Sai: dùng chung SG làm lưu lượng internet được phép tới web cũng tới được database.",
      "Đúng: chỉ tầng web mới kết nối được tới cổng database.",
      "Sai: Elastic IP đưa database ra internet.",
    ],
  },
  {
    id: "x1-25", d: 1, lvl: 2, // 1.2
    en: "A company's website uses an Application Load Balancer. A competitor is scraping the site's prices with bots that rotate through thousands of IP addresses. The company wants to reduce the scraping without blocking legitimate users. Which solution is the MOST appropriate?",
    vi: "Website của một công ty dùng Application Load Balancer. Một đối thủ đang cào giá bằng bot xoay vòng qua hàng nghìn địa chỉ IP. Công ty muốn giảm việc cào mà không chặn người dùng hợp lệ. Giải pháp nào phù hợp nhất?",
    opts: [
      ["Add each bot IP address to a deny rule in the network ACL of the load balancer subnets", "Thêm từng IP của bot vào rule deny trong network ACL của subnet chứa load balancer"],
      ["Use AWS WAF with the Bot Control managed rule group on the load balancer", "Dùng AWS WAF với managed rule group Bot Control trên load balancer"],
      ["Enable AWS Shield Standard", "Bật AWS Shield Standard"],
      ["Encrypt the price data with AWS KMS", "Mã hóa dữ liệu giá bằng AWS KMS"],
    ],
    ans: [1],
    exp: "Bot tầng ứng dụng với IP xoay vòng → AWS WAF Bot Control (managed rule group nhận diện bot theo hành vi, không chỉ theo IP).",
    why: [
      "Sai: hàng nghìn IP thay đổi liên tục, NACL không theo kịp và có số rule hạn chế.",
      "Đúng: Bot Control nhận diện và xử lý lưu lượng bot ở tầng 7.",
      "Sai: Shield Standard đã có sẵn và chống DDoS tầng mạng, không chống cào dữ liệu.",
      "Sai: trang web vẫn phải hiển thị giá cho khách, mã hóa at rest không ngăn cào.",
    ],
  },
  {
    id: "x1-26", d: 1, lvl: 2, // 1.2
    en: "A company has a dedicated 10 Gbps AWS Direct Connect connection. A regulator requires encryption of all traffic at layer 2 between the company's router and the Direct Connect location, without the throughput limits of IPsec VPN tunnels. Which solution meets this requirement?",
    vi: "Một công ty có kết nối AWS Direct Connect dedicated 10 Gbps. Cơ quan quản lý yêu cầu mã hóa mọi lưu lượng ở lớp 2 giữa router của công ty và Direct Connect location, không bị giới hạn thông lượng của tunnel IPsec VPN. Giải pháp nào đáp ứng?",
    opts: [
      ["Enable VPC Flow Logs", "Bật VPC Flow Logs"],
      ["Use AWS Client VPN endpoints over the Direct Connect connection for all traffic", "Dùng AWS Client VPN endpoint trên kết nối Direct Connect cho mọi lưu lượng"],
      ["Enable MAC Security (MACsec) on the Direct Connect connection", "Bật MAC Security (MACsec) trên kết nối Direct Connect"],
      ["Use a public virtual interface", "Dùng public virtual interface"],
    ],
    ans: [2],
    exp: "Mã hóa lớp 2 trên Direct Connect dedicated → MACsec (hỗ trợ kết nối dedicated 10 Gbps, 100 Gbps, 400 Gbps tại một số điểm).",
    why: [
      "Sai: Flow Logs chỉ ghi metadata, không mã hóa.",
      "Sai: Client VPN dành cho người dùng từ xa, không mã hóa lớp 2 đường trục.",
      "Đúng: MACsec mã hóa lớp 2 từ data center tới Direct Connect location trên kết nối dedicated.",
      "Sai: loại virtual interface không tự mã hóa lưu lượng.",
    ],
  },
  {
    id: "x1-27", d: 1, lvl: 2, // 1.2
    en: "A company's web application stores uploaded files in Amazon S3 and its users sign in through an Amazon Cognito user pool. API Gateway must reject requests that do not carry a valid token from the user pool. The company wants the simplest configuration. What should a solutions architect do?",
    vi: "Ứng dụng web của một công ty lưu file upload trên S3 và người dùng đăng nhập qua Cognito user pool. API Gateway phải từ chối request không mang token hợp lệ từ user pool. Công ty muốn cấu hình đơn giản nhất. Solutions architect nên làm gì?",
    opts: [
      ["Write a Lambda authorizer that validates the tokens", "Viết Lambda authorizer kiểm tra token"],
      ["Require an API key on every method", "Yêu cầu API key trên mọi method"],
      ["Use IAM authorization and create an IAM user with access keys for every app user", "Dùng IAM authorization và tạo IAM user có access key cho từng người dùng app"],
      ["Configure a Cognito user pool authorizer on the API methods", "Cấu hình Cognito user pool authorizer trên các method của API"],
    ],
    ans: [3],
    exp: "Token từ Cognito user pool → Cognito user pool authorizer của API Gateway, không cần viết code.",
    why: [
      "Sai: làm được nhưng phải viết và vận hành code trong khi có tính năng dựng sẵn.",
      "Sai: API key không xác thực người dùng.",
      "Sai: không tạo IAM user cho khách hàng của ứng dụng.",
      "Đúng: API Gateway tự kiểm tra token của user pool chỉ bằng cấu hình.",
    ],
  },
  {
    id: "x1-28", d: 1, lvl: 2, // 1.2
    en: "A company must store an OAuth client secret that an application on AWS Lambda uses to call a partner API. The secret must be encrypted, access must be auditable, and the secret must be readable by a Lambda function in a second AWS account. Which solution meets these requirements?",
    vi: "Một công ty cần lưu OAuth client secret mà ứng dụng trên Lambda dùng để gọi API của đối tác. Secret phải được mã hóa, việc truy cập phải kiểm toán được và một Lambda function ở AWS account thứ hai phải đọc được secret. Giải pháp nào đáp ứng?",
    opts: [
      ["Store the secret in AWS Secrets Manager encrypted with a customer managed KMS key, and grant access through the secret's resource policy and the key policy", "Lưu secret trong AWS Secrets Manager mã hóa bằng customer managed KMS key, cấp quyền qua resource policy của secret và key policy"],
      ["Store the secret as a Lambda environment variable in both accounts", "Lưu secret làm biến môi trường Lambda ở cả hai account"],
      ["Store the secret in a public S3 object with an obscure name", "Lưu secret trong object S3 public có tên khó đoán"],
      ["Store the secret in the function code and restrict who can view the code", "Lưu secret trong code của function và giới hạn ai xem được code"],
    ],
    ans: [0],
    exp: "Chia sẻ secret cross-account: resource policy của secret + customer managed key (key policy cho account kia). Mọi lần đọc có trong CloudTrail.",
    why: [
      "Đúng: mã hóa, kiểm toán qua CloudTrail và chia sẻ cross-account bằng hai policy.",
      "Sai: nhân đôi secret ở hai nơi, không có kiểm toán truy cập và khó cập nhật.",
      "Sai: object public thì ai tìm ra URL đều đọc được.",
      "Sai: ghi cứng trong code là thực hành kém và không chia sẻ có kiểm soát được.",
    ],
  },
  {
    id: "x1-29", d: 1, lvl: 2, // 1.2
    en: "A company wants to receive findings when S3 buckets are accessed in suspicious ways, such as from known malicious IP addresses or through unusual API patterns that suggest data exfiltration. Which solution meets this requirement with the LEAST effort?",
    vi: "Một công ty muốn nhận finding khi S3 bucket bị truy cập theo cách đáng ngờ, như từ IP độc hại đã biết hoặc theo mẫu API bất thường gợi ý việc đánh cắp dữ liệu. Giải pháp nào ít công sức nhất?",
    opts: [
      ["Analyze S3 server access logs with a custom Amazon EMR job", "Phân tích S3 server access log bằng job Amazon EMR tự viết"],
      ["Enable Amazon GuardDuty with S3 protection", "Bật Amazon GuardDuty kèm S3 protection"],
      ["Enable Amazon Inspector", "Bật Amazon Inspector"],
      ["Enable S3 Versioning", "Bật S3 Versioning"],
    ],
    ans: [1],
    exp: "Phát hiện hành vi truy cập đáng ngờ (threat detection) → GuardDuty; gói S3 protection mở rộng phân tích sang hoạt động trên dữ liệu S3.",
    why: [
      "Sai: tự xây pipeline phân tích tốn nhiều công và thiếu threat intelligence.",
      "Đúng: GuardDuty là dịch vụ threat detection managed, có gói bảo vệ cho S3.",
      "Sai: Inspector quét lỗ hổng trên compute, không theo dõi truy cập S3.",
      "Sai: Versioning giúp khôi phục, không phát hiện truy cập đáng ngờ.",
    ],
  },
  {
    id: "x1-30", d: 1, lvl: 2, // 1.2
    en: "A company has two VPCs with overlapping CIDR ranges in different accounts. An application in VPC A must call one internal HTTPS service in VPC B. No other connectivity between the VPCs is allowed. Which solution meets these requirements?",
    vi: "Một công ty có hai VPC có dải CIDR trùng nhau ở hai account khác nhau. Một ứng dụng ở VPC A cần gọi một dịch vụ HTTPS nội bộ ở VPC B. Không được có kết nối nào khác giữa hai VPC. Giải pháp nào đáp ứng?",
    opts: [
      ["A VPC peering connection with security groups", "Kết nối VPC peering kèm security group"],
      ["A transit gateway with both VPCs attached", "Transit gateway gắn cả hai VPC"],
      ["An interface VPC endpoint in VPC A that connects to an AWS PrivateLink endpoint service in VPC B", "Interface VPC endpoint ở VPC A nối tới endpoint service AWS PrivateLink ở VPC B"],
      ["An internet-facing Application Load Balancer in VPC B", "Application Load Balancer internet-facing ở VPC B"],
    ],
    ans: [2],
    exp: "Một dịch vụ, CIDR trùng, không nối mạng → PrivateLink.",
    why: [
      "Sai: peering không tạo được giữa hai VPC có CIDR trùng nhau.",
      "Sai: định tuyến qua transit gateway cũng không xử lý được CIDR trùng và nối cả mạng.",
      "Đúng: PrivateLink chỉ phơi đúng dịch vụ đó qua IP private trong VPC A.",
      "Sai: đưa dịch vụ nội bộ ra internet.",
    ],
  },
  {
    id: "x1-31", d: 1, lvl: 2, // 1.2
    en: "A company's EC2 instances run in private subnets across three Availability Zones. The company wants managed, highly available outbound internet access without creating and routing to a separate NAT gateway in each zone. Which option should a solutions architect evaluate?",
    vi: "Các EC2 instance của một công ty chạy ở private subnet trên ba Availability Zone. Công ty muốn đường ra internet dạng managed, có high availability, mà không phải tạo và định tuyến tới NAT gateway riêng ở từng AZ. Solutions architect nên xem xét lựa chọn nào?",
    opts: [
      ["A single NAT instance in one Availability Zone", "Một NAT instance ở một AZ"],
      ["An egress-only internet gateway for IPv4 traffic", "Egress-only internet gateway cho lưu lượng IPv4"],
      ["A gateway VPC endpoint", "Gateway VPC endpoint"],
      ["A regional NAT gateway", "Regional NAT gateway"],
    ],
    ans: [3],
    exp: "AWS có regional NAT gateway: đơn giản hóa kiến trúc mạng và có high availability theo mặc định, thay cho việc tạo NAT gateway zonal ở từng AZ.",
    why: [
      "Sai: NAT instance tự quản lý và là single point of failure.",
      "Sai: egress-only internet gateway chỉ dành cho IPv6.",
      "Sai: gateway endpoint chỉ dẫn tới S3 và DynamoDB, không ra internet.",
      "Đúng: regional NAT gateway cung cấp high availability mặc định mà không cần NAT gateway riêng từng AZ.",
    ],
  },
  {
    id: "x1-32", d: 1, lvl: 2, // 1.2
    en: "A company's containers on Amazon ECS with AWS Fargate need a database password at startup. The password is stored in AWS Secrets Manager. Which approach provides the password to the containers MOST securely?",
    vi: "Các container của một công ty trên Amazon ECS với Fargate cần mật khẩu database lúc khởi động. Mật khẩu lưu trong AWS Secrets Manager. Cách nào đưa mật khẩu tới container an toàn nhất?",
    opts: [
      ["Reference the secret's ARN in the task definition and grant the task execution role permission to read it", "Tham chiếu ARN của secret trong task definition và cấp quyền đọc cho task execution role"],
      ["Copy the password into the task definition as a plaintext environment variable", "Chép mật khẩu vào task definition dưới dạng biến môi trường văn bản thường"],
      ["Build the password into the container image", "Đóng mật khẩu vào container image"],
      ["Pass the password in the container's command line arguments", "Truyền mật khẩu trong tham số dòng lệnh của container"],
    ],
    ans: [0],
    exp: "ECS hỗ trợ tham chiếu secret của Secrets Manager trong task definition; giá trị được tiêm lúc chạy, quyền đọc do IAM role kiểm soát.",
    why: [
      "Đúng: giá trị không nằm trong task definition hay image, truy cập kiểm soát bằng IAM.",
      "Sai: ai xem được task definition đều thấy mật khẩu.",
      "Sai: ai kéo được image đều lấy được mật khẩu và đổi mật khẩu phải build lại.",
      "Sai: tham số dòng lệnh hiện trong cấu hình và log.",
    ],
  },
  {
    id: "x1-33", d: 1, lvl: 2, // 1.2
    en: "A company wants a consolidated view of security findings from Amazon GuardDuty, Amazon Inspector, and Amazon Macie across all its accounts, together with automated checks against security best practice standards. Which service should the company use?",
    vi: "Một công ty muốn một góc nhìn hợp nhất về finding bảo mật từ GuardDuty, Inspector và Macie trên mọi account, cùng với các kiểm tra tự động theo chuẩn best practice bảo mật. Công ty nên dùng dịch vụ nào?",
    opts: [
      ["AWS Artifact", "AWS Artifact"],
      ["AWS Security Hub", "AWS Security Hub"],
      ["AWS CloudTrail", "AWS CloudTrail"],
      ["AWS Systems Manager Parameter Store", "AWS Systems Manager Parameter Store"],
    ],
    ans: [1],
    exp: "Gom finding từ nhiều dịch vụ và account + kiểm tra theo chuẩn bảo mật → AWS Security Hub (phần quản lý tình trạng bảo mật nay có tên AWS Security Hub CSPM).",
    why: [
      "Sai: Artifact cung cấp tài liệu tuân thủ của AWS.",
      "Đúng: Security Hub cho góc nhìn tổng thể về tình trạng bảo mật và gom finding.",
      "Sai: CloudTrail ghi lời gọi API, không tổng hợp finding.",
      "Sai: Parameter Store lưu cấu hình.",
    ],
  },
  {
    id: "x1-34", d: 1, lvl: 2, // 1.2
    en: "A company is designing protection for a public web application. Which statements about AWS WAF and AWS Shield are correct? (Choose TWO.)",
    vi: "Một công ty thiết kế lớp bảo vệ cho ứng dụng web công khai. Phát biểu nào về AWS WAF và AWS Shield là đúng? (Chọn 2.)",
    opts: [
      ["AWS Shield Standard must be purchased separately for each resource", "AWS Shield Standard phải mua riêng cho từng tài nguyên"],
      ["AWS WAF can be associated directly with a Network Load Balancer", "AWS WAF gắn trực tiếp được vào Network Load Balancer"],
      ["AWS WAF can filter requests based on their content, such as SQL injection patterns", "AWS WAF lọc được request dựa trên nội dung, ví dụ mẫu SQL injection"],
      ["AWS Shield Advanced automatically protects every resource in the account after subscription", "AWS Shield Advanced tự bảo vệ mọi tài nguyên trong account sau khi đăng ký"],
      ["AWS Shield Standard protects all AWS customers at no additional charge", "AWS Shield Standard bảo vệ mọi khách hàng AWS mà không tính thêm phí"],
    ],
    ans: [2, 4],
    exp: "Shield Standard: tự động, không thêm phí. WAF: lọc theo nội dung HTTP. Shield Advanced cần thêm từng tài nguyên; WAF không gắn vào NLB.",
    why: [
      "Sai: Shield Standard tự động có cho mọi khách hàng, không phải mua.",
      "Sai: NLB không thuộc các loại tài nguyên WAF hỗ trợ.",
      "Đúng: WAF kiểm tra nội dung request ở tầng 7.",
      "Sai: Shield Advanced chỉ bảo vệ tài nguyên bạn thêm vào diện bảo vệ.",
      "Đúng: mọi khách hàng được Shield Standard bảo vệ tự động, không thêm phí.",
    ],
  },
  {
    id: "x1-35", d: 1, lvl: 2, // 1.2
    en: "A company's branch office connects to a VPC with an AWS Site-to-Site VPN connection. The network team configured only one of the tunnels. During AWS maintenance on the VPN endpoint, the office lost connectivity. What should the team do to improve availability?",
    vi: "Văn phòng chi nhánh của một công ty nối với VPC bằng kết nối AWS Site-to-Site VPN. Đội mạng chỉ cấu hình một tunnel. Trong lúc AWS bảo trì VPN endpoint, văn phòng mất kết nối. Đội nên làm gì để tăng tính sẵn sàng?",
    opts: [
      ["Increase the CPU and memory of the customer gateway device and restart the existing tunnel", "Tăng CPU, bộ nhớ của thiết bị customer gateway và khởi động lại tunnel hiện có"],
      ["Replace the VPN with VPC peering", "Thay VPN bằng VPC peering"],
      ["Configure the second tunnel of the VPN connection on the customer gateway device", "Cấu hình tunnel thứ hai của kết nối VPN trên thiết bị customer gateway"],
      ["Enable VPC Flow Logs for the VPN subnets", "Bật VPC Flow Logs cho các subnet VPN"],
    ],
    ans: [2],
    exp: "Mỗi kết nối Site-to-Site VPN có hai tunnel để dự phòng; cần cấu hình cả hai để khi một tunnel bảo trì thì tunnel kia vẫn chạy.",
    why: [
      "Sai: thiết bị mạnh hơn không giúp gì khi tunnel duy nhất phía AWS đang bảo trì.",
      "Sai: peering không nối được mạng on-premises.",
      "Đúng: hai tunnel dùng hai endpoint khác nhau phía AWS nên có dự phòng.",
      "Sai: Flow Logs chỉ ghi nhận lưu lượng.",
    ],
  },
  {
    id: "x1-36", d: 1, lvl: 2, // 1.2
    en: "A company's developers need occasional SSH access to EC2 instances in private subnets. The company uses a bastion host today. Auditors complain that the bastion's port 22 is open to the internet and that key pairs are shared. Which change BEST addresses both findings?",
    vi: "Developer của một công ty thỉnh thoảng cần SSH vào EC2 ở private subnet. Hiện công ty dùng bastion host. Kiểm toán viên phàn nàn cổng 22 của bastion mở ra internet và key pair bị dùng chung. Thay đổi nào xử lý tốt nhất cả hai phát hiện?",
    opts: [
      ["Move the bastion host to a different public subnet", "Chuyển bastion host sang public subnet khác"],
      ["Change the SSH port on the bastion host to a non-standard port", "Đổi cổng SSH của bastion sang cổng không chuẩn"],
      ["Rotate the shared key pair every month", "Đổi key pair dùng chung mỗi tháng"],
      ["Remove the bastion host and use AWS Systems Manager Session Manager with IAM-based access", "Bỏ bastion host và dùng Session Manager của AWS Systems Manager với phân quyền bằng IAM"],
    ],
    ans: [3],
    exp: "Session Manager loại bỏ cả cổng inbound lẫn SSH key; truy cập theo danh tính IAM của từng người và ghi log được.",
    why: [
      "Sai: cổng 22 vẫn mở và key vẫn dùng chung.",
      "Sai: đổi cổng chỉ là che giấu, cổng vẫn mở ra internet.",
      "Sai: key vẫn dùng chung và cổng 22 vẫn mở.",
      "Đúng: không còn cổng inbound, không còn key pair, mỗi người dùng danh tính riêng.",
    ],
  },
  {
    id: "x1-37", d: 1, lvl: 2, // 1.2
    en: "A company processes credit card numbers that customers submit in a web form through Amazon CloudFront. Only the payment microservice should be able to read the card numbers; other components that handle the request must see only ciphertext for that field. Which CloudFront feature meets this requirement?",
    vi: "Một công ty xử lý số thẻ tín dụng khách nhập trong form web đi qua CloudFront. Chỉ microservice thanh toán được đọc số thẻ; các thành phần khác xử lý request chỉ được thấy bản mã của trường đó. Tính năng nào của CloudFront đáp ứng?",
    opts: [
      ["Field-level encryption", "Mã hóa ở mức trường (field-level encryption)"],
      ["Geographic restrictions on the distribution", "Geographic restriction trên distribution"],
      ["Origin Shield", "Origin Shield"],
      ["Signed cookies", "Signed cookie"],
    ],
    ans: [0],
    exp: "Mã hóa riêng một trường nhạy cảm tại edge, chỉ dịch vụ giữ khóa riêng giải mã được → CloudFront field-level encryption.",
    why: [
      "Đúng: trường được mã hóa bằng khóa công khai tại edge và giữ nguyên dạng mã qua các tầng.",
      "Sai: geo restriction chặn theo quốc gia.",
      "Sai: Origin Shield là lớp cache giảm tải cho origin.",
      "Sai: signed cookie kiểm soát ai xem được nội dung, không mã hóa trường dữ liệu.",
    ],
  },
  {
    id: "x1-38", d: 1, lvl: 2, // 1.2
    en: "A company wants every security group in its organization to be audited automatically, and security groups that allow SSH from 0.0.0.0/0 must be reported and remediated across all accounts. Which service provides this centrally?",
    vi: "Một công ty muốn mọi security group trong organization được kiểm tra tự động, và security group cho SSH từ 0.0.0.0/0 phải được báo cáo và khắc phục trên mọi account. Dịch vụ nào cung cấp việc này tập trung?",
    opts: [
      ["AWS Certificate Manager with managed renewal turned on for all certificates", "AWS Certificate Manager có bật managed renewal cho mọi chứng chỉ"],
      ["AWS Firewall Manager with a security group audit policy", "AWS Firewall Manager với policy kiểm tra security group"],
      ["Amazon Macie", "Amazon Macie"],
      ["AWS Direct Connect", "AWS Direct Connect"],
    ],
    ans: [1],
    exp: "Firewall Manager quản lý tập trung không chỉ WAF mà cả policy security group cho toàn organization, có tự động khắc phục.",
    why: [
      "Sai: ACM quản lý chứng chỉ TLS.",
      "Đúng: policy security group của Firewall Manager kiểm tra và khắc phục rule quá rộng trên mọi account.",
      "Sai: Macie tìm dữ liệu nhạy cảm trong S3.",
      "Sai: Direct Connect là kết nối mạng riêng.",
    ],
  },
  {
    id: "x1-39", d: 1, lvl: 2, // 1.2
    en: "An application in a VPC uploads large files to Amazon S3 through a gateway endpoint. The bucket policy allows access only from the company's public NAT IP address by using aws:SourceIp. After the gateway endpoint was added, uploads from the VPC started to fail. Why?",
    vi: "Một ứng dụng trong VPC upload file lớn lên S3 qua gateway endpoint. Bucket policy chỉ cho truy cập từ IP public của NAT của công ty bằng aws:SourceIp. Sau khi thêm gateway endpoint, upload từ VPC bắt đầu thất bại. Vì sao?",
    opts: [
      ["Gateway endpoints do not support uploads", "Gateway endpoint không hỗ trợ upload"],
      ["Gateway endpoints require an AWS WAF web ACL", "Gateway endpoint cần web ACL của AWS WAF"],
      ["Requests through the endpoint no longer come from the NAT gateway's public IP address, so the aws:SourceIp condition does not match", "Request qua endpoint không còn đến từ IP public của NAT gateway nên điều kiện aws:SourceIp không khớp"],
      ["Gateway endpoints work only with buckets in another Region", "Gateway endpoint chỉ dùng với bucket ở Region khác"],
    ],
    ans: [2],
    exp: "Lưu lượng qua VPC endpoint không mang IP public của NAT. Bucket policy nên chuyển sang aws:SourceVpce hoặc aws:SourceVpc.",
    why: [
      "Sai: gateway endpoint hỗ trợ đầy đủ thao tác của S3.",
      "Sai: WAF không liên quan tới gateway endpoint.",
      "Đúng: điều kiện theo IP public không còn đúng khi request đi qua endpoint.",
      "Sai: gateway endpoint phục vụ S3 trong cùng Region với VPC.",
    ],
  },
  {
    id: "x1-40", d: 1, lvl: 2, // 1.2
    en: "A company is designing identity management for a new mobile app. Which pairings of requirement and Amazon Cognito component are correct? (Choose TWO.)",
    vi: "Một công ty thiết kế việc quản lý danh tính cho một ứng dụng mobile mới. Cặp yêu cầu và thành phần Amazon Cognito nào đúng? (Chọn 2.)",
    opts: [
      ["Hosting sign-up and sign-in with MFA for app users: user pool", "Đăng ký, đăng nhập có MFA cho người dùng app: user pool"],
      ["Giving employees single sign-on to the AWS Management Console across accounts: user pool", "Cho nhân viên single sign-on vào AWS Management Console trên nhiều account: user pool"],
      ["Storing database passwords with automatic rotation: identity pool", "Lưu mật khẩu database có rotation tự động: identity pool"],
      ["Granting guest users limited temporary AWS credentials: identity pool", "Cấp credential AWS tạm thời, hạn chế cho người dùng khách: identity pool"],
      ["Filtering SQL injection attempts: user pool", "Lọc các nỗ lực SQL injection: user pool"],
    ],
    ans: [0, 3],
    exp: "User pool = thư mục người dùng và xác thực. Identity pool = credential AWS tạm thời, kể cả cho khách chưa đăng nhập.",
    why: [
      "Đúng: user pool lo đăng ký, đăng nhập và MFA.",
      "Sai: SSO của nhân viên vào AWS account là việc của IAM Identity Center.",
      "Sai: lưu và rotation mật khẩu là việc của Secrets Manager.",
      "Đúng: identity pool cấp credential tạm thời, hỗ trợ cả danh tính chưa xác thực.",
      "Sai: lọc SQL injection là việc của AWS WAF.",
    ],
  },
  {
    id: "x1-41", d: 1, lvl: 2, // 1.2
    en: "A company inspects all traffic between its VPCs and the internet. It needs stateful inspection with Suricata-compatible rules in a central place, and it already uses AWS Transit Gateway. Which architecture meets these requirements?",
    vi: "Một công ty kiểm tra mọi lưu lượng giữa các VPC và internet. Công ty cần kiểm tra stateful với rule tương thích Suricata ở một nơi tập trung và đã dùng AWS Transit Gateway. Kiến trúc nào đáp ứng?",
    opts: [
      ["Add network ACL rules to every subnet in every VPC", "Thêm rule network ACL vào mọi subnet ở mọi VPC"],
      ["Enable Amazon GuardDuty in every account", "Bật Amazon GuardDuty ở mọi account"],
      ["Attach an AWS WAF web ACL to the transit gateway", "Gắn web ACL của AWS WAF vào transit gateway"],
      ["Deploy AWS Network Firewall in an inspection VPC and route traffic through it from the transit gateway", "Triển khai AWS Network Firewall trong một inspection VPC và route lưu lượng qua đó từ transit gateway"],
    ],
    ans: [3],
    exp: "Kiểm tra stateful tập trung với rule Suricata → AWS Network Firewall trong inspection VPC sau transit gateway.",
    why: [
      "Sai: NACL là stateless, không có rule Suricata và phân tán khắp nơi.",
      "Sai: GuardDuty phát hiện mối đe dọa từ log, không nằm trên đường đi để kiểm tra và chặn.",
      "Sai: WAF không gắn được vào transit gateway.",
      "Đúng: Network Firewall là firewall stateful managed, hỗ trợ rule tương thích Suricata.",
    ],
  },
  {
    id: "x1-42", d: 1, lvl: 2, // 1.2
    en: "A company's API Gateway REST API must be callable only from applications inside the company's VPCs and must not be reachable from the internet. Which configuration meets this requirement?",
    vi: "REST API trên API Gateway của một công ty chỉ được gọi từ ứng dụng bên trong các VPC của công ty và không được tới được từ internet. Cấu hình nào đáp ứng?",
    opts: [
      ["A private API that is accessed through an interface VPC endpoint, with a resource policy that allows only that endpoint", "API dạng private truy cập qua interface VPC endpoint, kèm resource policy chỉ cho endpoint đó"],
      ["A Regional API with an API key requirement", "API dạng Regional có yêu cầu API key"],
      ["An edge-optimized API with a usage plan", "API dạng edge-optimized kèm usage plan"],
      ["A Regional API with AWS Shield Advanced", "API dạng Regional kèm AWS Shield Advanced"],
    ],
    ans: [0],
    exp: "API chỉ gọi được từ trong VPC → private API của API Gateway, truy cập qua interface endpoint và giới hạn bằng resource policy.",
    why: [
      "Đúng: private API không có đường từ internet; resource policy giới hạn theo VPC endpoint.",
      "Sai: API Regional vẫn mở ra internet, API key không phải kiểm soát truy cập mạng.",
      "Sai: edge-optimized API phơi qua mạng edge ra internet.",
      "Sai: Shield chống DDoS, API vẫn công khai.",
    ],
  },
  {
    id: "x1-43", d: 1, lvl: 2, // 1.2
    en: "A company runs Windows and Linux EC2 instances in several accounts. The security team must patch operating systems on a schedule and report patch compliance without logging in to each instance. Which solution meets these requirements?",
    vi: "Một công ty chạy EC2 Windows và Linux ở nhiều account. Đội bảo mật phải vá hệ điều hành theo lịch và báo cáo mức tuân thủ bản vá mà không đăng nhập vào từng instance. Giải pháp nào đáp ứng?",
    opts: [
      ["Amazon Inspector with agentless scanning only, reviewed manually by the security team", "Chỉ dùng Amazon Inspector với agentless scanning, đội bảo mật tự xem kết quả"],
      ["AWS Systems Manager Patch Manager with maintenance windows", "AWS Systems Manager Patch Manager với maintenance window"],
      ["AWS Shield Advanced", "AWS Shield Advanced"],
      ["Amazon Detective", "Amazon Detective"],
    ],
    ans: [1],
    exp: "Vá OS theo lịch và báo cáo compliance → Systems Manager Patch Manager. Inspector tìm lỗ hổng nhưng không cài bản vá.",
    why: [
      "Sai: Inspector phát hiện lỗ hổng, không triển khai bản vá.",
      "Đúng: Patch Manager tự động vá theo lịch và báo cáo tuân thủ cho cả đội máy.",
      "Sai: AWS Shield chống tấn công DDoS, không làm việc mà đề yêu cầu.",
      "Sai: Detective phục vụ điều tra finding.",
    ],
  },
  {
    id: "x1-44", d: 1, lvl: 2, // 1.3
    en: "A company must encrypt objects in Amazon S3. The security team wants encryption with the LEAST key management effort and has no requirement to audit or control individual keys. Which option should a solutions architect choose?",
    vi: "Một công ty phải mã hóa object trong Amazon S3. Đội bảo mật muốn mã hóa với ít công quản lý khóa nhất và không có yêu cầu kiểm toán hay kiểm soát từng khóa. Solutions architect nên chọn gì?",
    opts: [
      ["Client-side encryption with keys stored on premises", "Client-side encryption với khóa lưu ở on-premises"],
      ["SSE-KMS with a customer managed key and a custom key policy", "SSE-KMS với customer managed key và key policy tùy chỉnh"],
      ["SSE-S3, which Amazon S3 applies to new objects by default", "SSE-S3, vốn được S3 áp mặc định cho object mới"],
      ["An AWS CloudHSM cluster with a custom key store", "Cluster AWS CloudHSM với custom key store"],
    ],
    ans: [2],
    exp: "Ít công quản lý khóa nhất và không cần kiểm soát khóa → SSE-S3: mọi object mới tự được mã hóa, không thêm phí, không phải quản lý gì.",
    why: [
      "Sai: tự giữ và quản lý khóa là nhiều công nhất.",
      "Sai: customer managed key thêm việc quản lý policy, rotation và phí KMS mà yêu cầu không cần.",
      "Đúng: S3 lo toàn bộ khóa; đây là mặc định cho object mới.",
      "Sai: CloudHSM đòi vận hành cluster HSM riêng, vượt xa nhu cầu.",
    ],
  },
  {
    id: "x1-45", d: 1, lvl: 2, // 1.3
    en: "A company replicates encrypted data between two AWS Regions. An application in the second Region must decrypt ciphertext that was produced in the first Region without calling AWS KMS in the first Region and without re-encrypting the data. Which solution meets these requirements?",
    vi: "Một công ty nhân bản dữ liệu mã hóa giữa hai Region. Ứng dụng ở Region thứ hai phải giải mã bản mã tạo ra ở Region thứ nhất mà không gọi KMS ở Region thứ nhất và không mã hóa lại dữ liệu. Giải pháp nào đáp ứng?",
    opts: [
      ["Create two independent KMS keys with the same alias in both Regions", "Tạo hai KMS key độc lập cùng alias ở hai Region"],
      ["Export the key material from AWS KMS and import it into the second Region", "Export key material từ KMS và import vào Region thứ hai"],
      ["Use an AWS managed key, which is shared across Regions", "Dùng AWS managed key, vốn dùng chung giữa các Region"],
      ["Create a multi-Region primary key and a replica key in the second Region", "Tạo multi-Region primary key và một replica key ở Region thứ hai"],
    ],
    ans: [3],
    exp: "Multi-Region key: các khóa liên quan có cùng key ID và key material, mã hóa ở Region này và giải mã ở Region khác mà không cần mã hóa lại.",
    why: [
      "Sai: alias giống nhau không làm key material giống nhau; khóa kia không giải mã được.",
      "Sai: key material do KMS sinh không export được.",
      "Sai: AWS managed key là riêng từng Region.",
      "Đúng: replica key có cùng key material nên giải mã được tại Region thứ hai.",
    ],
  },
  {
    id: "x1-46", d: 1, lvl: 2, // 1.3
    en: "A company's legal department places a hold on certain documents in an S3 bucket because of ongoing litigation. The documents must not be deleted until the legal department releases them, and the end date is unknown. The bucket uses S3 Object Lock. Which feature should be applied to the documents?",
    vi: "Phòng pháp chế của một công ty yêu cầu giữ một số tài liệu trong S3 bucket vì đang có tranh tụng. Tài liệu không được xóa cho tới khi phòng pháp chế cho phép, và chưa biết ngày kết thúc. Bucket dùng S3 Object Lock. Nên áp tính năng nào cho các tài liệu?",
    opts: [
      ["A legal hold", "Legal hold"],
      ["A lifecycle expiration rule", "Lifecycle rule expiration"],
      ["A retention period of 1 day in governance mode", "Retention 1 ngày ở governance mode"],
      ["S3 Intelligent-Tiering", "S3 Intelligent-Tiering"],
    ],
    ans: [0],
    exp: "Không biết ngày kết thúc → legal hold: bảo vệ như retention nhưng không có ngày hết hạn, giữ tới khi được gỡ.",
    why: [
      "Đúng: legal hold không có ngày hết hạn và chỉ hết hiệu lực khi được gỡ bỏ.",
      "Sai: expiration rule xóa object, ngược với yêu cầu.",
      "Sai: retention 1 ngày hết hiệu lực sau một ngày.",
      "Sai: Intelligent-Tiering tối ưu chi phí lưu trữ, không chống xóa.",
    ],
  },
  {
    id: "x1-47", d: 1, lvl: 2, // 1.3
    en: "A company must encrypt an existing unencrypted Amazon EBS data volume that is attached to a production EC2 instance. Which steps should a solutions architect take? (Choose TWO.)",
    vi: "Một công ty phải mã hóa một EBS data volume chưa mã hóa đang gắn vào EC2 instance production. Solutions architect nên thực hiện những bước nào? (Chọn 2.)",
    opts: [
      ["Create a snapshot of the volume and copy the snapshot with encryption enabled", "Tạo snapshot của volume và copy snapshot có bật mã hóa"],
      ["Modify the existing volume and turn on the encryption attribute", "Modify volume hiện có và bật thuộc tính mã hóa"],
      ["Create a new volume from the encrypted snapshot and attach it in place of the original volume", "Tạo volume mới từ snapshot mã hóa và gắn thay cho volume gốc"],
      ["Enable encryption by default and wait for the existing volume to be converted", "Bật encryption by default và chờ volume hiện có được chuyển đổi"],
      ["Attach an IAM role with KMS permissions to the instance to encrypt the volume in place", "Gắn IAM role có quyền KMS vào instance để mã hóa volume tại chỗ"],
    ],
    ans: [0, 2],
    exp: "Volume chưa mã hóa không bật mã hóa tại chỗ được: snapshot → copy có mã hóa → tạo volume mới → thay volume cũ.",
    why: [
      "Đúng: copy snapshot là lúc áp mã hóa cho dữ liệu.",
      "Sai: không có thuộc tính mã hóa để bật trên volume đang tồn tại.",
      "Đúng: volume tạo từ snapshot mã hóa sẽ được mã hóa và thay cho volume gốc.",
      "Sai: encryption by default không có tác dụng với volume có sẵn.",
      "Sai: quyền KMS không biến volume chưa mã hóa thành mã hóa.",
    ],
  },
  {
    id: "x1-48", d: 1, lvl: 2, // 1.3
    en: "A company's security policy separates duties: one team administers KMS keys but must not be able to decrypt data, and application roles use the keys but must not be able to change key settings. Where should a solutions architect implement this separation?",
    vi: "Chính sách bảo mật của công ty tách nhiệm vụ: một đội quản trị KMS key nhưng không được giải mã dữ liệu, còn role của ứng dụng dùng khóa nhưng không được đổi thiết lập khóa. Solutions architect nên triển khai sự tách biệt này ở đâu?",
    opts: [
      ["In the bucket policy of the S3 bucket that stores the encrypted data, with one statement per team", "Trong bucket policy của S3 bucket chứa dữ liệu mã hóa, mỗi đội một câu"],
      ["In the key policy, with separate statements for key administrators and key users", "Trong key policy, với các câu riêng cho key administrator và key user"],
      ["In a network ACL of the VPC", "Trong network ACL của VPC"],
      ["In the AWS managed key for the service", "Trong AWS managed key của dịch vụ"],
    ],
    ans: [1],
    exp: "Quyền với KMS key được quyết định trước hết ở key policy; mẫu chuẩn là tách câu cho key administrator (quản lý) và key user (Encrypt, Decrypt, GenerateDataKey).",
    why: [
      "Sai: bucket policy kiểm soát object, không kiểm soát ai quản trị hay dùng khóa.",
      "Đúng: key policy là nơi chính kiểm soát quyền với khóa và cho phép tách hai vai trò.",
      "Sai: NACL lọc lưu lượng mạng.",
      "Sai: không sửa được key policy của AWS managed key.",
    ],
  },
  {
    id: "x1-49", d: 1, lvl: 2, // 1.3
    en: "A company keeps daily Amazon RDS automated backups. A compliance rule now requires that database backups be kept for 7 years. What should a solutions architect recommend?",
    vi: "Một công ty giữ automated backup hằng ngày của Amazon RDS. Quy định compliance mới yêu cầu giữ backup database 7 năm. Solutions architect nên đề xuất gì?",
    opts: [
      ["Increase the automated backup retention period of the DB instance from 7 days to 7 years", "Tăng retention của automated backup của DB instance từ 7 ngày lên 7 năm"],
      ["Enable Multi-AZ on the DB instance", "Bật Multi-AZ cho DB instance"],
      ["Use AWS Backup with a backup plan that retains the recovery points for 7 years", "Dùng AWS Backup với backup plan giữ recovery point 7 năm"],
      ["Create a read replica in another Region", "Tạo read replica ở Region khác"],
    ],
    ans: [2],
    exp: "Retention của automated backup RDS tối đa 35 ngày. Lưu dài hạn cần snapshot được quản lý, ví dụ bằng AWS Backup với retention theo backup plan.",
    why: [
      "Sai: retention của automated backup chỉ đặt được từ 0 đến 35 ngày.",
      "Sai: Multi-AZ phục vụ tính sẵn sàng, không phải lưu giữ backup.",
      "Đúng: AWS Backup quản lý lịch và retention dài hạn cho backup của RDS.",
      "Sai: read replica là bản sao đang chạy, không phải backup lịch sử 7 năm.",
    ],
  },
  {
    id: "x1-50", d: 1, lvl: 2, // 1.3
    en: "A company's S3 bucket policy must reject any object upload that is not encrypted with SSE-KMS. Which approach enforces this?",
    vi: "Bucket policy của một công ty phải từ chối mọi object upload không mã hóa bằng SSE-KMS. Cách nào ép được điều này?",
    opts: [
      ["Enable S3 Versioning and MFA delete", "Bật S3 Versioning và MFA delete"],
      ["Enable S3 server access logging", "Bật S3 server access logging"],
      ["Enable S3 Transfer Acceleration", "Bật S3 Transfer Acceleration"],
      ["Add a Deny statement for s3:PutObject when the s3:x-amz-server-side-encryption condition key is not aws:kms", "Thêm câu Deny s3:PutObject khi condition key s3:x-amz-server-side-encryption không phải aws:kms"],
    ],
    ans: [3],
    exp: "Ép kiểu mã hóa khi upload → bucket policy Deny PutObject dựa trên condition key s3:x-amz-server-side-encryption.",
    why: [
      "Sai: Versioning và MFA delete chống xóa, không kiểm tra mã hóa.",
      "Sai: log chỉ ghi nhận request.",
      "Sai: Transfer Acceleration tăng tốc upload.",
      "Đúng: request PutObject không khai báo SSE-KMS bị từ chối rõ ràng.",
    ],
  },
  {
    id: "x1-51", d: 1, lvl: 2, // 1.3
    en: "A company wants to protect against the accidental deletion of Amazon EBS snapshots and EBS-backed AMIs by operators. Deleted items must be recoverable for 14 days. Which solution meets this requirement with the LEAST effort?",
    vi: "Một công ty muốn phòng việc vận hành viên xóa nhầm EBS snapshot và AMI dựa trên EBS. Thứ đã xóa phải khôi phục được trong 14 ngày. Giải pháp nào ít công sức nhất?",
    opts: [
      ["Create Recycle Bin retention rules with a 14-day retention period", "Tạo retention rule của Recycle Bin với thời gian lưu 14 ngày"],
      ["Copy every snapshot and AMI to Amazon S3 Glacier Deep Archive manually each day", "Copy thủ công mọi snapshot và AMI sang S3 Glacier Deep Archive mỗi ngày"],
      ["Enable S3 Versioning on the snapshot bucket", "Bật S3 Versioning trên bucket chứa snapshot"],
      ["Enable termination protection on the EC2 instances", "Bật termination protection cho EC2 instance"],
    ],
    ans: [0],
    exp: "Recycle Bin cho phép khôi phục EBS volume, snapshot và AMI lỡ xóa trước khi hết thời gian retention.",
    why: [
      "Đúng: tài nguyên bị xóa nằm lại trong Recycle Bin và khôi phục được trong 14 ngày.",
      "Sai: thủ công, tốn công và snapshot không copy trực tiếp sang lớp lưu trữ của bạn như vậy.",
      "Sai: snapshot EBS nằm trong S3 do AWS quản lý, bạn không có bucket để bật Versioning.",
      "Sai: termination protection bảo vệ instance, không bảo vệ snapshot hay AMI.",
    ],
  },
  {
    id: "x1-52", d: 1, lvl: 2, // 1.3
    en: "A company classifies its data as public, internal, or restricted. Which actions help implement appropriate controls based on this classification? (Choose TWO.)",
    vi: "Một công ty phân loại dữ liệu thành public, internal và restricted. Hành động nào giúp triển khai kiểm soát phù hợp dựa trên phân loại này? (Chọn 2.)",
    opts: [
      ["Store all data in one bucket with one policy so that classification is not needed", "Lưu mọi dữ liệu trong một bucket với một policy để khỏi cần phân loại"],
      ["Tag resources with their classification and use the tags in access policies", "Gắn tag phân loại cho tài nguyên và dùng tag trong policy truy cập"],
      ["Use Amazon Macie to discover sensitive data that is stored in buckets not marked as restricted", "Dùng Amazon Macie tìm dữ liệu nhạy cảm đang nằm trong bucket chưa được đánh dấu restricted"],
      ["Disable AWS CloudTrail for buckets that hold restricted data to avoid logging sensitive names", "Tắt CloudTrail cho bucket chứa dữ liệu restricted để khỏi ghi tên nhạy cảm"],
      ["Apply the weakest control to all classes to keep operations simple", "Áp mức kiểm soát yếu nhất cho mọi loại để vận hành đơn giản"],
    ],
    ans: [1, 2],
    exp: "Phân loại dữ liệu chỉ có giá trị khi gắn với control: tag để policy và báo cáo dựa vào, Macie để phát hiện dữ liệu nhạy cảm bị đặt sai chỗ.",
    why: [
      "Sai: gộp chung làm mất khả năng áp control khác nhau theo mức nhạy cảm.",
      "Đúng: tag phân loại cho phép ABAC, lifecycle và báo cáo theo mức nhạy cảm.",
      "Đúng: Macie phát hiện dữ liệu nhạy cảm trong S3 để sửa phân loại.",
      "Sai: dữ liệu restricted càng cần log truy cập để kiểm toán.",
      "Sai: dữ liệu restricted cần control mạnh hơn, không phải yếu nhất.",
    ],
  },
  {
    id: "x1-53", d: 1, lvl: 2, // 1.3
    en: "A company uses Amazon EFS for shared application data. A new requirement states that data must be encrypted in transit between the EC2 instances and the file system. What should a solutions architect do?",
    vi: "Một công ty dùng Amazon EFS cho dữ liệu dùng chung của ứng dụng. Yêu cầu mới nêu dữ liệu phải được mã hóa khi truyền giữa EC2 instance và file system. Solutions architect nên làm gì?",
    opts: [
      ["Enable EBS encryption by default", "Bật EBS encryption by default"],
      ["Mount the file system with the EFS mount helper and the TLS option", "Mount file system bằng EFS mount helper với tùy chọn TLS"],
      ["Create an ACM certificate and attach it to the mount targets of the file system", "Tạo chứng chỉ ACM và gắn vào mount target của file system"],
      ["Place the instances and the file system in the same subnet", "Đặt instance và file system trong cùng subnet"],
    ],
    ans: [1],
    exp: "Mã hóa in transit của EFS được bật lúc mount: EFS mount helper thiết lập kết nối TLS tới file system.",
    why: [
      "Sai: thiết lập của EBS không liên quan tới lưu lượng NFS của EFS.",
      "Đúng: mount helper với TLS mã hóa dữ liệu giữa client và EFS.",
      "Sai: EFS không dùng chứng chỉ ACM gắn vào file system.",
      "Sai: cùng subnet không có nghĩa là lưu lượng được mã hóa.",
    ],
  },
  {
    id: "x1-54", d: 1, lvl: 2, // 1.3
    en: "A company replicates objects from a source S3 bucket to a destination bucket in a different AWS account to protect against the compromise of the source account. Which configuration strengthens this protection?",
    vi: "Một công ty nhân bản object từ S3 bucket nguồn sang bucket đích ở AWS account khác để phòng trường hợp account nguồn bị xâm nhập. Cấu hình nào tăng cường sự bảo vệ này?",
    opts: [
      ["Disable S3 Versioning on the destination bucket to save cost", "Tắt S3 Versioning ở bucket đích để tiết kiệm"],
      ["Grant the source account full control of the destination bucket", "Cấp cho account nguồn toàn quyền với bucket đích"],
      ["Change replica ownership to the destination account and keep delete marker replication disabled", "Đổi quyền sở hữu bản sao sang account đích và giữ tắt việc nhân bản delete marker"],
      ["Make the destination bucket public for easier recovery", "Để bucket đích public cho dễ khôi phục"],
    ],
    ans: [2],
    exp: "Để bản sao an toàn khi account nguồn bị xâm nhập: account đích sở hữu bản sao, và delete marker không được nhân bản theo mặc định nên thao tác xóa ở nguồn không lan sang.",
    why: [
      "Sai: replication yêu cầu Versioning ở cả hai bucket.",
      "Sai: nếu account nguồn bị xâm nhập thì kẻ tấn công cũng kiểm soát được bucket đích.",
      "Đúng: account nguồn không còn quyền với bản sao và thao tác xóa không lan sang đích.",
      "Sai: bucket public làm lộ dữ liệu.",
    ],
  },
  {
    id: "x1-55", d: 1, lvl: 2, // 1.3
    en: "A company issues public TLS certificates from AWS Certificate Manager with DNS validation for its load balancers. An engineer asks what must be done so that the certificates continue to renew automatically. What should a solutions architect answer?",
    vi: "Một công ty cấp chứng chỉ TLS public từ ACM với DNS validation cho các load balancer. Một kỹ sư hỏi cần làm gì để chứng chỉ tiếp tục tự gia hạn. Solutions architect nên trả lời thế nào?",
    opts: [
      ["Import the certificates again every year", "Import lại chứng chỉ mỗi năm"],
      ["Open a support case before each expiration date", "Mở support case trước mỗi ngày hết hạn"],
      ["Rotate the certificate's private key manually in AWS KMS", "Tự xoay vòng private key của chứng chỉ trong KMS"],
      ["Keep the certificates in use by an AWS service and leave the DNS validation CNAME records in place", "Giữ chứng chỉ đang được một dịch vụ AWS dùng và để nguyên các bản ghi CNAME của DNS validation"],
    ],
    ans: [3],
    exp: "Managed renewal của ACM áp cho chứng chỉ do ACM cấp; với DNS validation, chứng chỉ đang được dùng và bản ghi CNAME còn nguyên thì ACM tự gia hạn.",
    why: [
      "Sai: import lại chỉ cần với chứng chỉ import, không phải chứng chỉ do ACM cấp.",
      "Sai: gia hạn là tự động, không cần Support.",
      "Sai: ACM quản lý private key của chứng chỉ nó cấp, không xoay vòng tay trong KMS.",
      "Đúng: đó là các điều kiện để managed renewal hoạt động với DNS validation.",
    ],
  },
  {
    id: "x1-56", d: 1, lvl: 2, // 1.3
    en: "A company stores archived contracts in Amazon S3. A user who has s3:GetObject permission on the bucket receives an AccessDenied error when downloading objects that are encrypted with SSE-KMS using a customer managed key. What is the MOST likely cause?",
    vi: "Một công ty lưu hợp đồng lưu trữ trong Amazon S3. Một user có quyền s3:GetObject trên bucket nhận lỗi AccessDenied khi tải object mã hóa SSE-KMS bằng customer managed key. Nguyên nhân có khả năng nhất là gì?",
    opts: [
      ["The user does not have kms:Decrypt permission on the KMS key", "User không có quyền kms:Decrypt trên KMS key"],
      ["SSE-KMS objects can be downloaded only by the root user of the bucket owner account", "Object SSE-KMS chỉ root user của account sở hữu bucket tải được"],
      ["The bucket does not have S3 Versioning enabled", "Bucket chưa bật S3 Versioning"],
      ["The objects must first be copied to another Region", "Object phải được copy sang Region khác trước"],
    ],
    ans: [0],
    exp: "Đọc object SSE-KMS cần cả quyền S3 lẫn quyền dùng khóa (kms:Decrypt) theo key policy hoặc IAM policy.",
    why: [
      "Đúng: thiếu quyền giải mã trên khóa thì S3 không trả được object dù có s3:GetObject.",
      "Sai: bất kỳ principal nào có đủ quyền S3 và KMS đều tải được.",
      "Sai: Versioning không liên quan tới quyền đọc.",
      "Sai: không có yêu cầu copy sang Region khác để đọc object.",
    ],
  },
  {
    id: "x1-57", d: 1, lvl: 2, // 1.3
    en: "A company must copy its AWS Backup recovery points to a second Region and to a dedicated backup account for disaster recovery and ransomware protection. Which statements are correct? (Choose TWO.)",
    vi: "Một công ty phải copy recovery point của AWS Backup sang Region thứ hai và sang một account backup riêng để disaster recovery và chống ransomware. Phát biểu nào đúng? (Chọn 2.)",
    opts: [
      ["AWS Backup cannot copy backups to another Region", "AWS Backup không copy được backup sang Region khác"],
      ["A backup plan can copy backups to another Region automatically on a schedule", "Backup plan có thể tự copy backup sang Region khác theo lịch"],
      ["Cross-account backup copies require the accounts to be in the same organization in AWS Organizations", "Cross-account copy yêu cầu các account thuộc cùng organization trong AWS Organizations"],
      ["Cross-account copies are possible only for Amazon S3 data", "Cross-account copy chỉ làm được với dữ liệu S3"],
      ["Backups copied to another account can still be deleted by any user in the source account", "Backup đã copy sang account khác vẫn bị bất kỳ user nào ở account nguồn xóa được"],
    ],
    ans: [1, 2],
    exp: "AWS Backup copy được sang Region khác theo yêu cầu hoặc tự động trong backup plan, và sang account khác trong cùng organization.",
    why: [
      "Sai: cross-Region copy là tính năng sẵn có của AWS Backup.",
      "Đúng: copy sang Region khác cấu hình được ngay trong backup plan.",
      "Đúng: tính năng cross-account của AWS Backup cần cấu trúc organization trong AWS Organizations.",
      "Sai: cross-account copy áp cho nhiều loại tài nguyên được hỗ trợ, không riêng S3.",
      "Sai: bản copy nằm ở account đích, do quyền của account đích kiểm soát.",
    ],
  },
  {
    id: "x1-58", d: 1, lvl: 2, // 1.3
    en: "A company must give its own key material to AWS for encrypting S3 objects on each request, and AWS must not store the key. The company accepts the work of managing the keys. Which S3 encryption option matches this description, and what should the architect check on a newly created bucket?",
    vi: "Một công ty phải tự đưa key material cho AWS để mã hóa object S3 theo từng request, và AWS không được lưu khóa. Công ty chấp nhận việc tự quản lý khóa. Lựa chọn mã hóa S3 nào khớp mô tả này, và architect cần kiểm tra gì trên bucket mới tạo?",
    opts: [
      ["SSE-S3; check that S3 Versioning is suspended", "SSE-S3; kiểm tra S3 Versioning đang suspend"],
      ["SSE-C; check whether SSE-C is enabled for the bucket, because it is disabled by default on new buckets", "SSE-C; kiểm tra SSE-C đã được bật cho bucket chưa, vì nó bị tắt mặc định trên bucket mới"],
      ["SSE-KMS with an AWS managed key; check the key rotation period", "SSE-KMS với AWS managed key; kiểm tra chu kỳ rotation"],
      ["DSSE-KMS; check that S3 Bucket Keys are enabled", "DSSE-KMS; kiểm tra S3 Bucket Key đã bật"],
    ],
    ans: [1],
    exp: "Khách hàng gửi khóa theo từng request, S3 không lưu khóa → SSE-C. Từ tháng 4/2026 SSE-C bị tắt mặc định trên bucket mới nên phải bật trong cấu hình mã hóa của bucket.",
    why: [
      "Sai: với SSE-S3 khóa do S3 quản lý, khách hàng không cung cấp khóa.",
      "Đúng: SSE-C dùng khóa khách hàng gửi kèm request và không lưu khóa; bucket mới mặc định chặn SSE-C.",
      "Sai: AWS managed key do AWS tạo và lưu trong KMS.",
      "Sai: DSSE-KMS dùng khóa KMS và không hỗ trợ Bucket Key.",
    ],
  },
  {
    id: "x1-59", d: 1, lvl: 2, // 1.3
    en: "A company needs to audit every read of objects in one sensitive S3 bucket, including who made the request and when. Which solution meets this requirement?",
    vi: "Một công ty cần kiểm toán mọi lần đọc object trong một S3 bucket nhạy cảm, gồm ai gửi request và lúc nào. Giải pháp nào đáp ứng?",
    opts: [
      ["Rely on the CloudTrail event history, which records all S3 object operations", "Dựa vào Event history của CloudTrail, coi như nó ghi mọi thao tác trên object S3"],
      ["Enable AWS Config for the bucket", "Bật AWS Config cho bucket"],
      ["Create a CloudTrail trail that logs S3 data events for the bucket", "Tạo trail của CloudTrail ghi S3 data event cho bucket"],
      ["Enable S3 Block Public Access", "Bật S3 Block Public Access"],
    ],
    ans: [2],
    exp: "GetObject là data event, không có trong Event history (chỉ gồm management event). Phải tạo trail và bật data event cho bucket.",
    why: [
      "Sai: Event history chỉ chứa management event trong 90 ngày, không có thao tác đọc object.",
      "Sai: Config ghi thay đổi cấu hình của bucket, không ghi từng lần đọc object.",
      "Đúng: data event ghi các thao tác mức object như GetObject kèm danh tính và thời điểm.",
      "Sai: Block Public Access ngăn truy cập public, không ghi log.",
    ],
  },
  {
    id: "x1-60", d: 1, lvl: 2, // 1.3
    en: "A healthcare company must align its AWS environment with a regulatory framework. It needs prebuilt collections of rules and remediation actions that can be deployed to every account in the organization and reported centrally. Which solution meets these requirements?",
    vi: "Một công ty y tế phải đưa môi trường AWS của mình khớp với một khung quy định. Công ty cần các bộ rule và hành động khắc phục dựng sẵn, triển khai được cho mọi account trong organization và báo cáo tập trung. Giải pháp nào đáp ứng?",
    opts: [
      ["AWS Config conformance packs deployed across the organization", "AWS Config conformance pack triển khai trên toàn organization"],
      ["AWS Artifact agreements", "Thỏa thuận trong AWS Artifact"],
      ["Amazon CloudWatch dashboards", "Dashboard của Amazon CloudWatch"],
      ["AWS Shield Advanced protections for every account in the organization", "Protection của AWS Shield Advanced cho mọi account trong organization"],
    ],
    ans: [0],
    exp: "Bộ rule + remediation đóng gói theo khung compliance, triển khai cho cả organization → AWS Config conformance pack.",
    why: [
      "Đúng: conformance pack gói nhiều Config rule và remediation, triển khai được ở mức organization.",
      "Sai: Artifact cung cấp tài liệu và thỏa thuận tuân thủ của AWS, không đánh giá tài nguyên của bạn.",
      "Sai: dashboard hiển thị metric, không đánh giá tuân thủ.",
      "Sai: Shield Advanced chống DDoS.",
    ],
  },
  // ── END ──
]);
