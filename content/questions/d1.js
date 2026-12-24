/* Câu luyện tập — Domain 1: Design Secure Architectures (120 câu). Dùng cho bài học, tab Luyện tập và ôn SRS.
 * Tự viết theo Exam Guide SAA-C03, KHÔNG sao chép đề thi thật hay Official Practice Question Set.
 * Mỗi câu: id (giữ nguyên khi sửa), d = domain, lvl: 2 = câu tình huống, en/vi = đề, opts = [[English, Tiếng Việt], …],
 * ans = chỉ số đáp án đúng (từ 0; nhiều đáp án → "(Choose TWO.)" trong en), exp = giải thích chung,
 * why = lý do cho từng lựa chọn. Chú thích sau id: task statement + bài học (nguồn của .parts/d1/tags.json). */
(window.CLF = window.CLF || {}).questions = (window.CLF.questions || []).concat([
  {
    id: "d1-1", d: 1, lvl: 1, // 1.1 1-1
    en: "A company runs a reporting application on Amazon EC2 instances. The application must read objects from an Amazon S3 bucket. The security team prohibits storing long-term credentials on the instances. Which solution meets these requirements?",
    vi: "Một công ty chạy ứng dụng báo cáo trên các EC2 instance. Ứng dụng cần đọc object từ một S3 bucket. Đội bảo mật cấm lưu credential dài hạn trên instance. Giải pháp nào đáp ứng yêu cầu?",
    opts: [
      ["Create an IAM role with read access to the bucket and attach it to the instances through an instance profile", "Tạo IAM role có quyền đọc bucket và gắn vào instance qua instance profile"],
      ["Create an IAM user, generate access keys, and store them encrypted in the application configuration file on each instance", "Tạo IAM user, sinh access key và lưu dạng mã hóa trong file cấu hình của ứng dụng trên từng instance"],
      ["Store IAM user access keys in the instance user data and rotate them every month", "Lưu access key của IAM user trong user data của instance và đổi mỗi tháng"],
      ["Make the bucket public and restrict access with a network ACL on the instance subnet", "Để bucket public và giới hạn truy cập bằng network ACL trên subnet của instance"],
    ],
    ans: [0],
    exp: "Từ khóa “no long-term credentials” trên EC2 → IAM role gắn qua instance profile. AWS cấp credential tạm thời và tự làm mới, không có access key nào nằm trên máy.",
    why: [
      "Đúng: role qua instance profile cấp credential tạm thời, tự xoay vòng, không lưu gì trên instance.",
      "Sai: access key của IAM user là credential dài hạn, đúng thứ bị cấm.",
      "Sai: user data vẫn chứa credential dài hạn và ai đọc được metadata đều thấy.",
      "Sai: bucket public làm lộ dữ liệu; network ACL của subnet không kiểm soát được ai đọc S3.",
    ],
  },
  {
    id: "d1-2", d: 1, lvl: 2, // 1.1 1-1
    en: "A platform team wants developers to create IAM roles for their own Lambda functions. Developers must never be able to create a role that has more permissions than a set the security team defines. Which approach meets these requirements with the LEAST operational overhead?",
    vi: "Đội platform muốn developer tự tạo IAM role cho Lambda function của họ. Developer tuyệt đối không được tạo role có quyền vượt quá tập quyền do đội bảo mật định nghĩa. Cách nào đáp ứng với ít công vận hành nhất?",
    opts: [
      ["Have the security team review and create every role that developers request", "Đội bảo mật duyệt và tự tạo từng role mà developer yêu cầu"],
      ["Allow developers to create roles only when a specific permissions boundary is attached to the new role", "Chỉ cho developer tạo role khi role mới có gắn một permissions boundary chỉ định"],
      ["Attach the AdministratorAccess policy to developers and audit all role creation events every week with AWS CloudTrail", "Gắn policy AdministratorAccess cho developer và kiểm toán mọi sự kiện tạo role hằng tuần bằng CloudTrail"],
      ["Add developers to an IAM group that has an inline policy denying all IAM actions", "Cho developer vào IAM group có inline policy cấm mọi action của IAM"],
    ],
    ans: [1],
    exp: "“Delegate role creation without privilege escalation” → permissions boundary. Điều kiện iam:PermissionsBoundary trong policy của developer buộc mọi role mới phải mang boundary, nên quyền thực tế không vượt trần.",
    why: [
      "Sai: làm được nhưng mọi role đều qua tay đội bảo mật, vận hành nặng nhất.",
      "Đúng: boundary đặt trần quyền cho role mới, developer tự phục vụ mà không thể nâng quyền.",
      "Sai: CloudTrail chỉ ghi lại sau khi việc đã xảy ra, không ngăn được role quá quyền.",
      "Sai: cấm mọi action IAM thì developer không tạo được role nào, không đạt yêu cầu tự phục vụ.",
    ],
  },
  {
    id: "d1-3", d: 1, lvl: 1, // 1.1 1-1
    en: "An IAM user has an identity-based policy that allows s3:* on all resources. A bucket policy on one bucket contains an explicit Deny for s3:DeleteObject for all principals. The user and the bucket are in the same account. What happens when the user tries to delete an object in that bucket?",
    vi: "Một IAM user có identity-based policy cho phép s3:* trên mọi tài nguyên. Bucket policy của một bucket có câu Deny rõ ràng với s3:DeleteObject cho mọi principal. User và bucket cùng account. Điều gì xảy ra khi user thử xóa object trong bucket đó?",
    opts: [
      ["The request is allowed because identity-based policies take precedence over bucket policies", "Request được phép vì identity-based policy ưu tiên hơn bucket policy"],
      ["The request is allowed because in the same account either policy can grant access", "Request được phép vì trong cùng account chỉ cần một trong hai policy cấp quyền"],
      ["The request is denied because an explicit deny overrides any allow", "Request bị từ chối vì explicit deny ghi đè mọi allow"],
      ["The request is denied because bucket policies cannot be combined with IAM policies", "Request bị từ chối vì bucket policy không dùng chung được với IAM policy"],
    ],
    ans: [2],
    exp: "Trong cùng account, quyền là hợp của hai loại policy, nhưng explicit Deny ở bất kỳ policy nào luôn thắng mọi Allow.",
    why: [
      "Sai: không có thứ tự ưu tiên giữa hai loại policy; Deny rõ ràng luôn thắng.",
      "Sai: quy tắc “một trong hai Allow là đủ” chỉ đúng khi không có explicit Deny.",
      "Đúng: explicit Deny trong bucket policy ghi đè Allow s3:* của user.",
      "Sai: hai loại policy được đánh giá cùng nhau; lý do từ chối là câu Deny, không phải xung đột.",
    ],
  },
  {
    id: "d1-4", d: 1, lvl: 1, // 1.1 1-1
    en: "A security engineer must make sure that IAM users can terminate production EC2 instances only when they have signed in with multi-factor authentication (MFA). Which solution meets this requirement?",
    vi: "Kỹ sư bảo mật cần bảo đảm IAM user chỉ terminate được EC2 instance production khi họ đã đăng nhập bằng MFA. Giải pháp nào đáp ứng?",
    opts: [
      ["Enable MFA delete on the Amazon EBS volumes of the instances", "Bật MFA delete trên EBS volume của các instance"],
      ["Configure an account password policy that requires strong passwords", "Đặt password policy của account yêu cầu mật khẩu mạnh"],
      ["Enable termination protection on every production instance", "Bật termination protection trên mọi instance production"],
      ["Add a condition on aws:MultiFactorAuthPresent to the policy statement that allows ec2:TerminateInstances", "Thêm điều kiện aws:MultiFactorAuthPresent vào câu policy cho phép ec2:TerminateInstances"],
    ],
    ans: [3],
    exp: "Yêu cầu MFA cho một API cụ thể → condition key aws:MultiFactorAuthPresent trong IAM policy.",
    why: [
      "Sai: MFA delete là tính năng của S3 Versioning, không tồn tại cho EBS.",
      "Sai: password policy chỉ quy định độ mạnh mật khẩu, không kiểm tra MFA cho API.",
      "Sai: termination protection chặn mọi người như nhau và ai có quyền đều tắt được, không liên quan MFA.",
      "Đúng: điều kiện này chỉ cho phép action khi phiên đăng nhập đã xác thực MFA.",
    ],
  },
  {
    id: "d1-5", d: 1, lvl: 1, // 1.1 1-1
    en: "A company has just created a new standalone AWS account for a production workload. Which actions should a solutions architect take to secure the root user? (Choose TWO.)",
    vi: "Một công ty vừa tạo AWS account độc lập mới cho workload production. Solutions architect nên làm gì để bảo vệ root user? (Chọn 2.)",
    opts: [
      ["Enable MFA for the root user", "Bật MFA cho root user"],
      ["Create root user access keys and store them in AWS Secrets Manager", "Tạo access key cho root user và lưu trong Secrets Manager"],
      ["Use the root user only for tasks that require root-level permissions", "Chỉ dùng root user cho các việc bắt buộc cần quyền root"],
      ["Attach a permissions boundary to the root user", "Gắn permissions boundary cho root user"],
      ["Share the root password with all administrators for emergencies", "Chia sẻ mật khẩu root cho mọi quản trị viên để dùng khi khẩn cấp"],
    ],
    ans: [0, 2],
    exp: "Best practice cho root user: bật MFA, không tạo access key, không dùng hằng ngày, chỉ dùng cho số ít việc bắt buộc.",
    why: [
      "Đúng: MFA là lớp bảo vệ bắt buộc nên có cho danh tính quyền cao nhất.",
      "Sai: không nên tạo access key cho root, cất ở đâu cũng vẫn là credential dài hạn toàn quyền.",
      "Đúng: việc hằng ngày dùng danh tính khác, root chỉ dành cho tác vụ bắt buộc.",
      "Sai: permissions boundary chỉ gắn được cho IAM user và role, không gắn cho root user.",
      "Sai: chia sẻ mật khẩu làm mất khả năng truy vết và tăng rủi ro lộ.",
    ],
  },
  {
    id: "d1-6", d: 1, lvl: 2, // 1.1 1-1
    en: "A company wants to find out which S3 buckets, IAM roles, and AWS KMS keys in its accounts can be accessed by principals outside its organization. Which solution provides this with the LEAST effort?",
    vi: "Một công ty muốn biết S3 bucket, IAM role và KMS key nào trong các account của mình đang cho principal bên ngoài organization truy cập. Giải pháp nào cho kết quả với ít công sức nhất?",
    opts: [
      ["Create an IAM Access Analyzer analyzer with the organization as the zone of trust", "Tạo analyzer của IAM Access Analyzer với zone of trust là organization"],
      ["Enable Amazon Inspector and review the network reachability findings", "Bật Amazon Inspector và xem finding về network reachability"],
      ["Query AWS CloudTrail logs with Amazon Athena to find API calls made by other accounts", "Truy vấn log CloudTrail bằng Athena để tìm API call do account khác thực hiện"],
      ["Run Amazon Macie sensitive data discovery jobs on all buckets", "Chạy job tìm dữ liệu nhạy cảm của Macie trên mọi bucket"],
    ],
    ans: [0],
    exp: "“Resources shared with an external entity” → IAM Access Analyzer. Nó phân tích resource-based policy và sinh finding cho mọi tài nguyên cho phép truy cập từ ngoài zone of trust.",
    why: [
      "Đúng: Access Analyzer tự phân tích policy của bucket, role, KMS key và báo cái nào mở ra ngoài organization.",
      "Sai: Inspector tìm lỗ hổng phần mềm và cổng lộ trên compute, không phân tích policy chia sẻ.",
      "Sai: log chỉ cho thấy truy cập đã xảy ra, không cho thấy cái gì đang được phép; lại tốn công viết truy vấn.",
      "Sai: Macie tìm dữ liệu nhạy cảm trong S3, không bao quát role và KMS key.",
    ],
  },
  {
    id: "d1-7", d: 1, lvl: 2, // 1.1 1-1
    en: "A company has dozens of project teams. Each engineer must be able to manage only the EC2 instances that belong to the engineer's own project. New projects are added every month, and the company does not want to write a new policy for each project. Which solution meets these requirements?",
    vi: "Một công ty có hàng chục nhóm dự án. Mỗi kỹ sư chỉ được quản lý EC2 instance thuộc dự án của mình. Mỗi tháng có thêm dự án mới và công ty không muốn viết policy mới cho từng dự án. Giải pháp nào đáp ứng?",
    opts: [
      ["Create one IAM group and one customer managed policy for each project that lists the instance IDs of that project", "Tạo cho mỗi dự án một IAM group và một customer managed policy liệt kê instance ID của dự án đó"],
      ["Tag principals and instances with a project tag and use one policy that allows actions when the tags match", "Gắn tag project cho principal và instance, dùng một policy cho phép khi hai tag trùng nhau"],
      ["Create a separate VPC for each project and restrict access with security groups", "Tạo VPC riêng cho từng dự án và giới hạn bằng security group"],
      ["Attach a service control policy to each engineer that names the engineer's project", "Gắn service control policy cho từng kỹ sư, trong đó nêu tên dự án của họ"],
    ],
    ans: [1],
    exp: "“Scale permissions without new policies” → ABAC: một policy so sánh aws:PrincipalTag với aws:ResourceTag. Dự án mới chỉ cần gắn tag.",
    why: [
      "Sai: hoạt động được nhưng mỗi dự án mới lại phải viết và bảo trì policy, trái yêu cầu.",
      "Đúng: ABAC dùng tag nên một policy dùng cho mọi dự án, kể cả dự án tương lai.",
      "Sai: security group kiểm soát lưu lượng mạng, không kiểm soát ai gọi được API của EC2.",
      "Sai: SCP gắn vào account hoặc OU, không gắn cho từng người, và không cấp quyền.",
    ],
  },
  {
    id: "d1-8", d: 1, lvl: 1, // 1.1 1-1
    en: "A company migrates a self-managed MySQL database on Amazon EC2 to Amazon RDS for MySQL. Under the AWS shared responsibility model, which task remains the company's responsibility after the migration?",
    vi: "Một công ty chuyển database MySQL tự quản lý trên EC2 sang Amazon RDS for MySQL. Theo shared responsibility model, sau khi chuyển việc nào vẫn là trách nhiệm của công ty?",
    opts: [
      ["Patching the database engine software", "Vá phần mềm database engine"],
      ["Patching the operating system of the host that runs the DB instance", "Vá hệ điều hành của máy chủ chạy DB instance"],
      ["Controlling network access to the DB instance with security groups", "Kiểm soát truy cập mạng tới DB instance bằng security group"],
      ["Replacing failed storage hardware", "Thay phần cứng lưu trữ bị hỏng"],
    ],
    ans: [2],
    exp: "Với dịch vụ managed như RDS, AWS lo vá OS, vá engine và phần cứng. Khách hàng vẫn lo cấu hình truy cập (security group, IAM, user trong database), mã hóa và dữ liệu.",
    why: [
      "Sai: RDS thực hiện vá engine trong maintenance window, đây là phần AWS nhận thêm.",
      "Sai: khách hàng không truy cập được OS của máy chủ RDS; AWS vá.",
      "Đúng: cấu hình ai kết nối được tới database luôn thuộc về khách hàng.",
      "Sai: phần cứng vật lý luôn là trách nhiệm của AWS.",
    ],
  },
  {
    id: "d1-9", d: 1, lvl: 1, // 1.1 1-1
    en: "An IAM role has the AdministratorAccess managed policy attached. The role also has a permissions boundary that allows only Amazon S3 and Amazon DynamoDB actions. A user assumes the role and tries to launch an EC2 instance. What is the result?",
    vi: "Một IAM role được gắn managed policy AdministratorAccess. Role còn có permissions boundary chỉ cho phép action của S3 và DynamoDB. Một user assume role này và thử tạo EC2 instance. Kết quả là gì?",
    opts: [
      ["The instance launches because AdministratorAccess allows all actions", "Instance được tạo vì AdministratorAccess cho phép mọi action"],
      ["The instance launches because a permissions boundary applies only to IAM users, not to roles", "Instance được tạo vì permissions boundary chỉ áp cho IAM user, không áp cho role"],
      ["The request fails only if a service control policy also denies Amazon EC2", "Request chỉ thất bại nếu có thêm SCP cấm EC2"],
      ["The request is denied because the action is not allowed by the permissions boundary", "Request bị từ chối vì action không được permissions boundary cho phép"],
    ],
    ans: [3],
    exp: "Quyền thực tế = giao của identity-based policy và permissions boundary. EC2 không nằm trong boundary nên bị implicit deny.",
    why: [
      "Sai: boundary đặt trần; policy rộng hơn trần thì phần vượt không có hiệu lực.",
      "Sai: boundary gắn được cho cả IAM user và IAM role.",
      "Sai: không cần SCP; riêng boundary không cho phép là đủ để từ chối.",
      "Đúng: action phải được cả policy lẫn boundary cho phép, mà boundary chỉ có S3 và DynamoDB.",
    ],
  },
  {
    id: "d1-10", d: 1, lvl: 2, // 1.1 1-1
    en: "A solutions architect reviews an IAM role that an application has used for one year. The role has broad permissions, and the architect wants to reduce them to what the application actually uses. Which approach requires the LEAST manual analysis?",
    vi: "Solutions architect rà soát một IAM role mà ứng dụng đã dùng một năm. Role có quyền rộng và architect muốn thu hẹp về đúng những gì ứng dụng thật sự dùng. Cách nào cần ít phân tích thủ công nhất?",
    opts: [
      ["Use IAM Access Analyzer to generate a policy based on the role's AWS CloudTrail activity", "Dùng IAM Access Analyzer sinh policy dựa trên hoạt động của role trong CloudTrail"],
      ["Remove all permissions and add them back one at a time when the application reports errors", "Gỡ hết quyền rồi thêm lại từng quyền khi ứng dụng báo lỗi"],
      ["Replace the role's policies with the ReadOnlyAccess managed policy", "Thay policy của role bằng managed policy ReadOnlyAccess"],
      ["Enable AWS Config and review the configuration timeline of the role", "Bật AWS Config và xem configuration timeline của role"],
    ],
    ans: [0],
    exp: "IAM Access Analyzer có tính năng policy generation: đọc hoạt động trong CloudTrail và sinh policy chi tiết chỉ gồm action đã dùng.",
    why: [
      "Đúng: policy được sinh tự động từ hoạt động thật, đúng tinh thần least privilege.",
      "Sai: thử sai trên production gây gián đoạn và tốn nhiều công.",
      "Sai: ReadOnlyAccess vẫn rất rộng và có thể thiếu quyền ghi mà ứng dụng cần.",
      "Sai: Config cho thấy policy của role thay đổi ra sao, không cho biết quyền nào được dùng.",
    ],
  },
  {
    id: "d1-11", d: 1, lvl: 2, // 1.1 1-1
    en: "A company allows administrators to manage AWS resources only from the corporate network. Administrators sign in as IAM users. Which solution enforces this requirement?",
    vi: "Một công ty chỉ cho quản trị viên quản lý tài nguyên AWS từ mạng công ty. Quản trị viên đăng nhập bằng IAM user. Giải pháp nào ép được yêu cầu này?",
    opts: [
      ["Add inbound rules for the corporate IP range to the security groups of all resources in every VPC", "Thêm rule inbound cho dải IP công ty vào security group của mọi tài nguyên ở mọi VPC"],
      ["Attach a policy that denies all actions when aws:SourceIp is not in the corporate IP range", "Gắn policy Deny mọi action khi aws:SourceIp không thuộc dải IP công ty"],
      ["Create a network ACL that allows only the corporate IP range in every VPC", "Tạo network ACL chỉ cho dải IP công ty ở mọi VPC"],
      ["Enable AWS Shield Advanced on the account", "Bật AWS Shield Advanced cho account"],
    ],
    ans: [1],
    exp: "Giới hạn nơi gọi API AWS → IAM policy với condition aws:SourceIp. Security group và NACL chỉ lọc lưu lượng tới tài nguyên trong VPC, không lọc lời gọi API quản trị.",
    why: [
      "Sai: security group không chặn được lời gọi tới API của AWS như xóa bucket hay sửa IAM.",
      "Đúng: explicit Deny theo aws:SourceIp chặn mọi lời gọi API từ ngoài mạng công ty.",
      "Sai: API quản trị của AWS không đi qua VPC của bạn nên NACL không có tác dụng.",
      "Sai: Shield Advanced chống DDoS, không kiểm soát nguồn đăng nhập quản trị.",
    ],
  },
  {
    id: "d1-12", d: 1, lvl: 1, // 1.1 1-1
    en: "A developer's IAM policy allows iam:PassRole on all resources and full access to AWS Lambda. A security review flags this as a privilege escalation risk. Why?",
    vi: "IAM policy của một developer cho phép iam:PassRole trên mọi tài nguyên và toàn quyền với Lambda. Đợt rà soát bảo mật đánh dấu đây là rủi ro leo thang đặc quyền. Vì sao?",
    opts: [
      ["The developer can delete any IAM role in the account", "Developer có thể xóa bất kỳ IAM role nào trong account"],
      ["The developer can view the secret access keys of other users", "Developer có thể xem secret access key của user khác"],
      ["The developer can create a function that runs with a highly privileged role and use that role's permissions", "Developer có thể tạo function chạy bằng một role quyền cao và dùng quyền của role đó"],
      ["The developer can change the account's password policy", "Developer có thể đổi password policy của account"],
    ],
    ans: [2],
    exp: "iam:PassRole cho phép trao role cho dịch vụ. Nếu không giới hạn Resource, người dùng có thể gắn role admin vào Lambda rồi chạy code bằng quyền admin.",
    why: [
      "Sai: xóa role cần iam:DeleteRole, không phải PassRole.",
      "Sai: secret access key chỉ hiện một lần lúc tạo, không quyền nào xem lại được.",
      "Đúng: PassRole không giới hạn cho phép mượn quyền của bất kỳ role nào qua Lambda.",
      "Sai: đổi password policy cần iam:UpdateAccountPasswordPolicy.",
    ],
  },
  {
    id: "d1-13", d: 1, lvl: 1, // 1.1 1-1
    en: "A company's security policy states that human users must not have long-term AWS credentials. The company uses an external identity provider for its 300 employees. Which design aligns with AWS best practices?",
    vi: "Chính sách bảo mật của công ty quy định người dùng không được có credential AWS dài hạn. Công ty dùng một identity provider bên ngoài cho 300 nhân viên. Thiết kế nào đúng với best practice của AWS?",
    opts: [
      ["Create an IAM user for each employee and require access key rotation every 90 days", "Tạo IAM user cho từng nhân viên và bắt đổi access key mỗi 90 ngày"],
      ["Create one shared IAM user per department and enable MFA", "Tạo mỗi phòng ban một IAM user dùng chung và bật MFA"],
      ["Create IAM users without console passwords and distribute access keys to employees through AWS Secrets Manager", "Tạo IAM user không có mật khẩu console và phát access key cho nhân viên qua Secrets Manager"],
      ["Federate the identity provider with AWS so that employees assume roles and receive temporary credentials", "Federate identity provider với AWS để nhân viên assume role và nhận credential tạm thời"],
    ],
    ans: [3],
    exp: "Best practice: con người dùng federation với identity provider để nhận credential tạm thời qua role (thường qua IAM Identity Center).",
    why: [
      "Sai: access key đổi 90 ngày vẫn là credential dài hạn và phải quản lý 300 user.",
      "Sai: dùng chung user làm mất khả năng truy vết từng người, vẫn là credential dài hạn.",
      "Sai: access key vẫn là credential dài hạn dù phát qua kênh nào.",
      "Đúng: federation tận dụng IdP sẵn có, mọi phiên đều là credential tạm thời.",
    ],
  },
  {
    id: "d1-14", d: 1, lvl: 2, // 1.1 1-2
    en: "A company hires a third-party monitoring vendor that operates from its own AWS account and serves many customers. The vendor needs read-only access to the company's Amazon CloudWatch metrics. Which solution is the MOST secure?",
    vi: "Một công ty thuê nhà cung cấp dịch vụ giám sát bên thứ ba, họ hoạt động từ AWS account riêng và phục vụ nhiều khách hàng. Nhà cung cấp cần quyền chỉ đọc metric CloudWatch của công ty. Giải pháp nào an toàn nhất?",
    opts: [
      ["Create an IAM role that trusts the vendor's account and requires an external ID, with a read-only CloudWatch policy", "Tạo IAM role trust account của nhà cung cấp, yêu cầu external ID, kèm policy chỉ đọc CloudWatch"],
      ["Create an IAM user with read-only CloudWatch access and send the access keys to the vendor", "Tạo IAM user chỉ đọc CloudWatch và gửi access key cho nhà cung cấp"],
      ["Create an IAM role that trusts all AWS accounts and give the role ARN only to the vendor", "Tạo IAM role trust mọi AWS account và chỉ đưa ARN của role cho nhà cung cấp"],
      ["Add the vendor's employees as users in the company's IAM Identity Center directory", "Thêm nhân viên của nhà cung cấp làm user trong directory IAM Identity Center của công ty"],
    ],
    ans: [0],
    exp: "Bên thứ ba có account AWS riêng → cross-account role. Vì nhà cung cấp phục vụ nhiều khách hàng, thêm external ID trong trust policy để chống confused deputy.",
    why: [
      "Đúng: không chia sẻ credential dài hạn, quyền tối thiểu, external ID chống confused deputy.",
      "Sai: access key gửi ra ngoài là credential dài hạn, khó thu hồi và dễ lộ.",
      "Sai: trust mọi account nghĩa là ai biết ARN cũng assume được; ARN không phải bí mật.",
      "Sai: phải quản lý từng người của bên ngoài, và công cụ tự động của nhà cung cấp không đăng nhập kiểu đó.",
    ],
  },
  {
    id: "d1-15", d: 1, lvl: 2, // 1.1 1-2
    en: "A company has 30 AWS accounts in AWS Organizations and uses Microsoft Entra ID as its corporate identity provider. Employees need single sign-on access to several accounts with different permission levels. Which solution requires the LEAST operational overhead?",
    vi: "Một công ty có 30 AWS account trong AWS Organizations và dùng Microsoft Entra ID làm identity provider. Nhân viên cần single sign-on vào nhiều account với các mức quyền khác nhau. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Create IAM users in every account and synchronize passwords with a custom script", "Tạo IAM user ở mọi account và đồng bộ mật khẩu bằng script tự viết"],
      ["Enable AWS IAM Identity Center, connect it to the identity provider, and assign groups to permission sets in each account", "Bật IAM Identity Center, nối với identity provider và gán group vào permission set ở từng account"],
      ["Configure a separate SAML identity provider and set of roles manually in each of the 30 accounts", "Cấu hình thủ công SAML identity provider và bộ role riêng ở từng account trong 30 account"],
      ["Create an Amazon Cognito user pool and federate it with the identity provider", "Tạo Cognito user pool và federate với identity provider"],
    ],
    ans: [1],
    exp: "“SSO”, “multiple accounts”, “existing IdP”, “least operational overhead” → IAM Identity Center với permission set.",
    why: [
      "Sai: nhân đôi danh tính ở 30 account, credential dài hạn, vận hành rất nặng.",
      "Đúng: một nơi cấu hình, permission set tự triển khai thành role ở các account.",
      "Sai: hoạt động được nhưng phải lặp lại và bảo trì ở 30 account.",
      "Sai: Cognito dành cho người dùng của ứng dụng, không phải để nhân viên vào AWS account.",
    ],
  },
  {
    id: "d1-16", d: 1, lvl: 2, // 1.1 1-2
    en: "An AWS Lambda function in account A must copy objects from a bucket in account A to a bucket in account B in a single operation. Which configuration allows this while the function keeps its permissions in account A?",
    vi: "Một Lambda function ở account A cần copy object từ bucket ở account A sang bucket ở account B trong một thao tác. Cấu hình nào cho phép điều đó mà function vẫn giữ quyền ở account A?",
    opts: [
      ["Have the function assume a role in account B that has write access to the destination bucket", "Cho function assume một role ở account B có quyền ghi bucket đích"],
      ["Create an IAM user in account B and store its access keys in the function's environment variables", "Tạo IAM user ở account B và lưu access key trong biến môi trường của function"],
      ["Add a bucket policy on the destination bucket that allows the function's execution role, and allow the write in the role's identity-based policy", "Thêm bucket policy ở bucket đích cho phép execution role của function, và cho phép ghi trong identity-based policy của role"],
      ["Enable S3 Block Public Access on both buckets", "Bật S3 Block Public Access trên cả hai bucket"],
    ],
    ans: [2],
    exp: "Cần đồng thời quyền ở A (đọc) và ở B (ghi) → resource-based policy. Khi assume role ở B, principal chỉ còn quyền của role đó và mất quyền đọc ở A.",
    why: [
      "Sai: trong phiên assume role ở B, function không còn quyền đọc bucket nguồn ở A.",
      "Sai: credential dài hạn trong biến môi trường là thực hành kém và cũng không gộp được quyền hai phía.",
      "Đúng: bucket policy ở B cộng identity-based policy ở A cho phép cả hai phía, function giữ nguyên quyền gốc.",
      "Sai: Block Public Access chỉ ngăn truy cập public, không cấp quyền cross-account.",
    ],
  },
  {
    id: "d1-17", d: 1, lvl: 2, // 1.1 1-2
    en: "A company wants AWS applications such as Amazon WorkSpaces to authenticate users against its existing on-premises Microsoft Active Directory. The company does not want to store or synchronize directory data in the cloud. Which AWS Directory Service option should a solutions architect choose?",
    vi: "Một công ty muốn các ứng dụng AWS như Amazon WorkSpaces xác thực người dùng với Microsoft Active Directory on-premises sẵn có. Công ty không muốn lưu hay đồng bộ dữ liệu directory lên cloud. Solutions architect nên chọn lựa chọn nào của AWS Directory Service?",
    opts: [
      ["AWS Managed Microsoft AD with a two-way forest trust", "AWS Managed Microsoft AD với forest trust hai chiều"],
      ["Simple AD", "Simple AD"],
      ["An Amazon Cognito user pool", "Một Cognito user pool"],
      ["AD Connector", "AD Connector"],
    ],
    ans: [3],
    exp: "“Existing on-premises AD”, “no directory data in the cloud” → AD Connector: proxy chuyển yêu cầu đăng nhập về domain controller on-premises.",
    why: [
      "Sai: Managed Microsoft AD là một directory mới chạy trên AWS, tức là có dữ liệu directory trên cloud.",
      "Sai: Simple AD là directory độc lập trên AWS, không nối với AD on-premises.",
      "Sai: Cognito không phải lựa chọn của Directory Service và không phục vụ xác thực AD cho WorkSpaces.",
      "Đúng: AD Connector chỉ chuyển tiếp yêu cầu xác thực, danh tính vẫn ở on-premises.",
    ],
  },
  {
    id: "d1-18", d: 1, lvl: 2, // 1.1 1-2
    en: "A company runs Windows workloads on AWS that require a full Microsoft Active Directory, including Group Policy. Users in the on-premises Active Directory forest must be able to access these workloads with their existing credentials. Which solution meets these requirements with the LEAST management effort?",
    vi: "Một công ty chạy workload Windows trên AWS cần Microsoft Active Directory đầy đủ, gồm cả Group Policy. Người dùng trong forest Active Directory on-premises phải truy cập được workload này bằng credential sẵn có. Giải pháp nào đáp ứng với ít công quản lý nhất?",
    opts: [
      ["Deploy AWS Managed Microsoft AD and create a trust relationship with the on-premises forest", "Triển khai AWS Managed Microsoft AD và tạo trust với forest on-premises"],
      ["Deploy Simple AD and create a trust relationship with the on-premises forest", "Triển khai Simple AD và tạo trust với forest on-premises"],
      ["Install Active Directory domain controllers on Amazon EC2 instances and manage replication manually", "Cài domain controller Active Directory trên EC2 và tự tay quản lý replication"],
      ["Create IAM users that match the on-premises user names", "Tạo IAM user trùng tên với user on-premises"],
    ],
    ans: [0],
    exp: "Cần AD thật trên AWS và trust với on-premises → AWS Managed Microsoft AD. Simple AD không hỗ trợ trust.",
    why: [
      "Đúng: là Microsoft AD thật do AWS vận hành, hỗ trợ trust với forest on-premises.",
      "Sai: Simple AD không hỗ trợ trust relationship.",
      "Sai: làm được nhưng phải tự vá, sao lưu và giám sát domain controller.",
      "Sai: IAM user không phải danh tính Active Directory, workload Windows không dùng để đăng nhập domain được.",
    ],
  },
  {
    id: "d1-19", d: 1, lvl: 1, // 1.1 1-2
    en: "A CI/CD pipeline that runs outside AWS on a platform that issues OpenID Connect (OIDC) tokens must deploy resources to an AWS account. The company wants to avoid storing AWS access keys in the pipeline. Which solution meets these requirements?",
    vi: "Một pipeline CI/CD chạy ngoài AWS, trên nền tảng có phát token OpenID Connect (OIDC), cần triển khai tài nguyên vào một AWS account. Công ty không muốn lưu access key AWS trong pipeline. Giải pháp nào đáp ứng?",
    opts: [
      ["Create an IAM user for the pipeline and rotate its access keys with AWS Secrets Manager", "Tạo IAM user cho pipeline và xoay vòng access key bằng Secrets Manager"],
      ["Create an IAM OIDC identity provider and a role that the pipeline assumes with AssumeRoleWithWebIdentity", "Tạo IAM OIDC identity provider và một role để pipeline assume bằng AssumeRoleWithWebIdentity"],
      ["Create an AWS Site-to-Site VPN connection between the pipeline platform and the VPC", "Tạo kết nối Site-to-Site VPN giữa nền tảng pipeline và VPC"],
      ["Store the root user access keys in the pipeline's encrypted secret store", "Lưu access key của root user trong kho secret mã hóa của pipeline"],
    ],
    ans: [1],
    exp: "Workload ngoài AWS có token OIDC → IAM OIDC identity provider + sts:AssumeRoleWithWebIdentity, nhận credential tạm thời, không cần access key.",
    why: [
      "Sai: vẫn là access key dài hạn nằm trong pipeline, dù có xoay vòng.",
      "Đúng: pipeline đổi token OIDC lấy credential tạm thời của role, không lưu key nào.",
      "Sai: VPN là kết nối mạng, không giải quyết việc xác thực với API của AWS.",
      "Sai: access key của root là rủi ro lớn nhất, không bao giờ nên tạo.",
    ],
  },
  {
    id: "d1-20", d: 1, lvl: 2, // 1.1 1-2
    en: "An application calls AWS STS AssumeRole to get temporary credentials for a role in another account and requests a 6-hour session. The call fails with an error about the session duration. The application calls AssumeRole directly with IAM user credentials. What is the MOST likely cause?",
    vi: "Một ứng dụng gọi AssumeRole của AWS STS để lấy credential tạm thời cho role ở account khác và yêu cầu phiên 6 giờ. Lời gọi báo lỗi về thời hạn phiên. Ứng dụng gọi AssumeRole trực tiếp bằng credential của IAM user. Nguyên nhân có khả năng nhất là gì?",
    opts: [
      ["Temporary credentials can never last longer than 15 minutes", "Credential tạm thời không bao giờ kéo dài quá 15 phút"],
      ["Cross-account roles do not support temporary credentials", "Role cross-account không hỗ trợ credential tạm thời"],
      ["The role's maximum session duration setting is lower than 6 hours", "Thiết lập maximum session duration của role thấp hơn 6 giờ"],
      ["The application must use AssumeRoleWithSAML for sessions longer than 1 hour", "Ứng dụng phải dùng AssumeRoleWithSAML cho phiên dài hơn 1 giờ"],
    ],
    ans: [2],
    exp: "Phiên AssumeRole mặc định 1 giờ; muốn dài hơn phải tăng maximum session duration của role (đặt được từ 1 đến 12 giờ) rồi mới yêu cầu được DurationSeconds lớn hơn.",
    why: [
      "Sai: 15 phút là mức tối thiểu của phiên, không phải mức tối đa.",
      "Sai: assume role cross-account luôn trả credential tạm thời, đó là cách hoạt động chuẩn.",
      "Đúng: không thể yêu cầu phiên dài hơn maximum session duration của role, mặc định là 1 giờ.",
      "Sai: loại API không quyết định trần thời hạn; trần do thiết lập của role.",
    ],
  },
  {
    id: "d1-21", d: 1, lvl: 1, // 1.1 1-2
    en: "A company's operations engineers work in a central account. They occasionally need administrative access to a production account. The company wants each access to be temporary and logged. Which solution meets these requirements?",
    vi: "Kỹ sư vận hành của công ty làm việc ở một account trung tâm. Thỉnh thoảng họ cần quyền quản trị ở account production. Công ty muốn mỗi lần truy cập đều là tạm thời và được ghi log. Giải pháp nào đáp ứng?",
    opts: [
      ["Create a role in the production account that trusts the central account, and let the engineers switch to that role", "Tạo role ở account production trust account trung tâm và cho kỹ sư switch sang role đó"],
      ["Create a second IAM user for each engineer in the production account", "Tạo thêm một IAM user cho mỗi kỹ sư ở account production"],
      ["Share the production account's root user credentials through a password manager", "Chia sẻ credential root của account production qua trình quản lý mật khẩu"],
      ["Create a VPC peering connection between the two accounts", "Tạo VPC peering giữa hai account"],
    ],
    ans: [0],
    exp: "Truy cập cross-account tạm thời → role switching: AssumeRole trả credential tạm thời, và CloudTrail ghi lại mỗi lần assume.",
    why: [
      "Đúng: switch role cho credential tạm thời, mỗi lần AssumeRole đều có trong CloudTrail.",
      "Sai: user thứ hai là credential dài hạn, phải quản lý gấp đôi danh tính.",
      "Sai: dùng chung root không truy vết được từng người và vi phạm best practice.",
      "Sai: VPC peering nối mạng, không cấp quyền quản trị qua API của AWS.",
    ],
  },
  {
    id: "d1-22", d: 1, lvl: 1, // 1.1 1-2
    en: "A company has 15 employees and no existing identity provider. The employees need access to three AWS accounts in an organization. The company wants to follow AWS best practices and avoid IAM users. What should a solutions architect recommend?",
    vi: "Một công ty có 15 nhân viên và chưa có identity provider nào. Nhân viên cần truy cập ba AWS account trong một organization. Công ty muốn theo best practice của AWS và tránh dùng IAM user. Solutions architect nên đề xuất gì?",
    opts: [
      ["Deploy AWS Managed Microsoft AD and join all employee laptops to the domain", "Triển khai AWS Managed Microsoft AD và join laptop của nhân viên vào domain"],
      ["Create users and groups in the IAM Identity Center directory and assign permission sets", "Tạo user và group trong directory của IAM Identity Center và gán permission set"],
      ["Create one IAM role per employee in each account with a trust policy for the employee's email address", "Tạo mỗi nhân viên một IAM role ở từng account với trust policy theo địa chỉ email"],
      ["Create an Amazon Cognito identity pool with unauthenticated access", "Tạo Cognito identity pool cho phép truy cập không xác thực"],
    ],
    ans: [1],
    exp: "Không có IdP sẵn: IAM Identity Center có directory riêng để tạo user trực tiếp, vẫn cho SSO và credential tạm thời vào nhiều account.",
    why: [
      "Sai: dựng cả Active Directory cho 15 người là thừa và tốn công vận hành.",
      "Đúng: Identity Center tự làm nguồn danh tính được, không cần IdP ngoài hay IAM user.",
      "Sai: trust policy không nhận địa chỉ email làm principal; cách này không hoạt động.",
      "Sai: identity pool không xác thực cấp quyền cho khách ẩn danh của ứng dụng, không dành cho nhân viên.",
    ],
  },
  {
    id: "d1-23", d: 1, lvl: 2, // 1.1 1-2
    en: "A SaaS provider assumes IAM roles in hundreds of customer accounts to collect cost data. A security review warns that one customer could trick the provider into accessing another customer's account. Which control addresses this risk?",
    vi: "Một nhà cung cấp SaaS assume IAM role ở hàng trăm account khách hàng để thu thập dữ liệu chi phí. Đợt rà soát bảo mật cảnh báo một khách hàng có thể lừa nhà cung cấp truy cập account của khách hàng khác. Biện pháp nào xử lý rủi ro này?",
    opts: [
      ["Require MFA for the provider's IAM users", "Bắt buộc MFA cho IAM user của nhà cung cấp"],
      ["Shorten the role session duration to 15 minutes", "Rút thời hạn phiên của role xuống 15 phút"],
      ["Require a unique external ID for each customer in the trust policy of each role", "Yêu cầu external ID riêng cho từng khách hàng trong trust policy của mỗi role"],
      ["Encrypt the collected data with a customer managed KMS key that is unique for each customer", "Mã hóa dữ liệu thu được bằng customer managed KMS key riêng cho từng khách hàng"],
    ],
    ans: [2],
    exp: "Đây là vấn đề confused deputy. Chức năng chính của external ID là ngăn nó: nhà cung cấp gán mỗi khách hàng một ID riêng và trust policy chỉ cho assume khi ID khớp.",
    why: [
      "Sai: MFA bảo vệ việc đăng nhập của nhà cung cấp, không ngăn việc dùng nhầm role của khách khác.",
      "Sai: phiên ngắn chỉ giảm thời gian lộ, kẻ lừa vẫn đạt được mục đích.",
      "Đúng: external ID riêng từng khách bảo đảm role chỉ được assume khi nhà cung cấp hành động thay đúng khách đó.",
      "Sai: mã hóa bảo vệ dữ liệu lưu trữ, không liên quan việc assume nhầm role.",
    ],
  },
  {
    id: "d1-24", d: 1, lvl: 1, // 1.1 1-2
    en: "A company's servers in an on-premises data center need to call AWS APIs. The servers already have X.509 certificates issued by the company's public key infrastructure (PKI). The company wants the servers to use temporary credentials. Which solution meets these requirements?",
    vi: "Các server trong data center on-premises của một công ty cần gọi API của AWS. Server đã có chứng chỉ X.509 do hạ tầng khóa công khai (PKI) của công ty cấp. Công ty muốn server dùng credential tạm thời. Giải pháp nào đáp ứng?",
    opts: [
      ["Create an IAM user for each server and store the access keys in a file on the server's disk", "Tạo IAM user cho từng server và lưu access key trong một file trên đĩa của server"],
      ["Attach an instance profile to each on-premises server", "Gắn instance profile cho từng server on-premises"],
      ["Use an Amazon Cognito user pool to sign in each server", "Dùng Cognito user pool để đăng nhập từng server"],
      ["Use IAM Roles Anywhere to exchange the certificates for temporary credentials", "Dùng IAM Roles Anywhere để đổi chứng chỉ lấy credential tạm thời"],
    ],
    ans: [3],
    exp: "Workload ngoài AWS có chứng chỉ X.509 từ PKI → IAM Roles Anywhere cấp credential tạm thời của IAM role.",
    why: [
      "Sai: access key trên đĩa là credential dài hạn, trái yêu cầu.",
      "Sai: instance profile chỉ dùng cho EC2 instance, không gắn được cho server on-premises.",
      "Sai: user pool dành cho người dùng ứng dụng đăng nhập, không cấp credential AWS cho server.",
      "Đúng: Roles Anywhere dùng chứng chỉ X.509 sẵn có để xin credential tạm thời.",
    ],
  },
  {
    id: "d1-25", d: 1, lvl: 1, // 1.1 1-2
    en: "A company wants to give its customers' AWS accounts access to messages in an Amazon SQS queue. The customers' applications must keep using their own roles without switching identities. Which approach should a solutions architect use?",
    vi: "Một công ty muốn cho AWS account của khách hàng truy cập message trong một SQS queue. Ứng dụng của khách phải tiếp tục dùng role của chính họ, không đổi danh tính. Solutions architect nên dùng cách nào?",
    opts: [
      ["Add a queue policy that allows the customers' principals to receive messages", "Thêm queue policy cho phép principal của khách hàng nhận message"],
      ["Create an IAM group in the company's account and add the customers' roles to it", "Tạo IAM group ở account công ty và thêm role của khách vào"],
      ["Attach a permissions boundary to the queue", "Gắn permissions boundary cho queue"],
      ["Create a service control policy that allows sqs:ReceiveMessage", "Tạo service control policy cho phép sqs:ReceiveMessage"],
    ],
    ans: [0],
    exp: "SQS hỗ trợ resource-based policy (queue policy). Dùng nó cấp quyền cross-account thì bên gọi giữ nguyên danh tính và quyền của mình.",
    why: [
      "Đúng: queue policy nêu principal của account khách, họ truy cập bằng chính role của mình.",
      "Sai: IAM group chỉ chứa IAM user cùng account, không chứa role hay danh tính account khác.",
      "Sai: permissions boundary gắn cho user hoặc role, không gắn cho queue và không cấp quyền.",
      "Sai: SCP không cấp quyền và không áp cho account ngoài organization.",
    ],
  },
  {
    id: "d1-26", d: 1, lvl: 1, // 1.1 1-2
    en: "A role in account B trusts account A. A user in account A tries to assume the role and receives an AccessDenied error. The trust policy is correct. What is the MOST likely cause?",
    vi: "Một role ở account B trust account A. Một user ở account A thử assume role và nhận lỗi AccessDenied. Trust policy đã đúng. Nguyên nhân có khả năng nhất là gì?",
    opts: [
      ["Roles in another account cannot be assumed by IAM users, only by AWS services and other roles", "Role ở account khác không cho IAM user assume, chỉ cho AWS service và role khác"],
      ["The user has no identity-based policy that allows sts:AssumeRole on the role", "User không có identity-based policy cho phép sts:AssumeRole với role đó"],
      ["The two accounts are not connected with VPC peering", "Hai account chưa nối VPC peering"],
      ["The role does not have a permissions boundary", "Role chưa có permissions boundary"],
    ],
    ans: [1],
    exp: "Cross-account cần cả hai phía cho phép: trust policy ở account đích và identity-based policy ở account nguồn cho sts:AssumeRole.",
    why: [
      "Sai: IAM user và role đều assume được role nếu được phép.",
      "Đúng: thiếu quyền sts:AssumeRole ở phía account A thì request bị từ chối dù trust policy đúng.",
      "Sai: AssumeRole là lời gọi API tới STS, không phụ thuộc kết nối mạng giữa VPC.",
      "Sai: permissions boundary là tùy chọn và chỉ thu hẹp quyền, không phải điều kiện để assume.",
    ],
  },
  {
    id: "d1-27", d: 1, lvl: 1, // 1.1 1-2
    en: "A company uses a SAML 2.0 identity provider and has a single AWS account. Which statements about federating the identity provider with IAM are correct? (Choose TWO.)",
    vi: "Một công ty dùng identity provider SAML 2.0 và có một AWS account. Phát biểu nào về việc federate identity provider với IAM là đúng? (Chọn 2.)",
    opts: [
      ["Users receive temporary security credentials for an IAM role", "Người dùng nhận credential tạm thời của một IAM role"],
      ["The company must create an IAM user for every federated employee", "Công ty phải tạo IAM user cho từng nhân viên được federate"],
      ["Disabling a user in the identity provider removes that user's ability to sign in to AWS", "Vô hiệu hóa một người dùng ở identity provider làm họ không còn đăng nhập AWS được"],
      ["Federated users can sign in only to the AWS CLI, not to the console", "Người dùng federate chỉ đăng nhập được AWS CLI, không vào được console"],
      ["Federation requires AWS Direct Connect between the identity provider and AWS", "Federation cần AWS Direct Connect giữa identity provider và AWS"],
    ],
    ans: [0, 2],
    exp: "Federation SAML: IdP xác thực, AWS STS (AssumeRoleWithSAML) cấp credential tạm thời của role. Không cần IAM user cho từng người; quản lý vòng đời danh tính nằm ở IdP.",
    why: [
      "Đúng: AssumeRoleWithSAML trả credential tạm thời gắn với role.",
      "Sai: lợi ích chính của federation là không phải tạo IAM user cho mọi người.",
      "Đúng: danh tính nằm ở IdP, khóa ở đó thì không còn lấy được assertion để vào AWS.",
      "Sai: federation SAML hỗ trợ cả đăng nhập console lẫn gọi API.",
      "Sai: federation chạy qua HTTPS trên internet, không đòi kết nối riêng.",
    ],
  },
  {
    id: "d1-28", d: 1, lvl: 1, // 1.1 1-2
    en: "An application on Amazon ECS assumes role A through its task role. The application then uses role A's credentials to assume role B in another account and requests a 4-hour session. Role B has a maximum session duration of 8 hours. What happens?",
    vi: "Một ứng dụng trên ECS dùng task role để assume role A. Sau đó ứng dụng dùng credential của role A để assume role B ở account khác và yêu cầu phiên 4 giờ. Role B có maximum session duration 8 giờ. Điều gì xảy ra?",
    opts: [
      ["The request succeeds with a 4-hour session", "Request thành công với phiên 4 giờ"],
      ["The request succeeds with an 8-hour session", "Request thành công với phiên 8 giờ"],
      ["The request succeeds with a 4-hour session only if role A and role B are in the same account", "Request thành công với phiên 4 giờ chỉ khi role A và role B cùng account"],
      ["The request fails because role chaining limits the session to a maximum of 1 hour", "Request thất bại vì role chaining giới hạn phiên tối đa 1 giờ"],
    ],
    ans: [3],
    exp: "Dùng credential của role này để assume role khác là role chaining; phiên bị giới hạn tối đa 1 giờ bất kể maximum session duration của role đích.",
    why: [
      "Sai: với role chaining không thể yêu cầu phiên dài hơn 1 giờ.",
      "Sai: maximum session duration không áp dụng khi role được assume qua role chaining.",
      "Sai: giới hạn role chaining không phụ thuộc cùng hay khác account.",
      "Đúng: role chaining giới hạn phiên ở 1 giờ nên yêu cầu 4 giờ bị từ chối.",
    ],
  },
  {
    id: "d1-29", d: 1, lvl: 2, // 1.1 1-3
    en: "A company must keep all workloads in two specific AWS Regions for data residency. The company has 40 accounts in AWS Organizations. Account administrators have full IAM permissions. Which solution prevents the use of other Regions?",
    vi: "Một công ty phải giữ mọi workload trong hai Region cụ thể vì yêu cầu data residency. Công ty có 40 account trong AWS Organizations. Quản trị viên từng account có toàn quyền IAM. Giải pháp nào ngăn được việc dùng Region khác?",
    opts: [
      ["Attach an SCP to the organization root that denies actions when aws:RequestedRegion is not one of the two Regions", "Gắn SCP vào root của organization, Deny action khi aws:RequestedRegion không thuộc hai Region đó"],
      ["Ask each account administrator to attach an IAM policy that denies other Regions", "Yêu cầu quản trị viên từng account gắn IAM policy cấm Region khác"],
      ["Create AWS Config rules that report resources in other Regions", "Tạo AWS Config rule báo cáo tài nguyên ở Region khác"],
      ["Disable the other Regions in the AWS Billing console of the management account", "Tắt các Region khác trong console Billing của management account"],
    ],
    ans: [0],
    exp: "Guardrail cho mọi account mà admin của account không gỡ được → SCP. Mẫu phổ biến: Deny theo aws:RequestedRegion.",
    why: [
      "Đúng: SCP áp cho mọi member account và admin của account không vượt qua được.",
      "Sai: admin có toàn quyền IAM có thể tự gỡ policy đó bất cứ lúc nào.",
      "Sai: Config chỉ phát hiện sau khi tài nguyên đã tạo, không ngăn chặn.",
      "Sai: không có công tắc ở Billing để chặn Region cho các member account.",
    ],
  },
  {
    id: "d1-30", d: 1, lvl: 1, // 1.1 1-3
    en: "An SCP that denies all Amazon EC2 actions is attached to the root of an organization. An administrator in the management account can still launch EC2 instances. Why?",
    vi: "Một SCP cấm mọi action của EC2 được gắn vào root của organization. Một quản trị viên ở management account vẫn tạo được EC2 instance. Vì sao?",
    opts: [
      ["SCPs take up to 24 hours to take effect", "SCP mất tới 24 giờ mới có hiệu lực"],
      ["SCPs do not affect users or roles in the management account", "SCP không ảnh hưởng user và role trong management account"],
      ["SCPs apply only to IAM users, not to IAM roles", "SCP chỉ áp cho IAM user, không áp cho IAM role"],
      ["An SCP with a Deny statement must be attached to an OU, not to the root", "SCP có câu Deny phải gắn vào OU, không gắn được vào root"],
    ],
    ans: [1],
    exp: "SCP chỉ ảnh hưởng member account. User và role trong management account không bị SCP giới hạn, đó là lý do không nên chạy workload ở management account.",
    why: [
      "Sai: SCP không có độ trễ kiểu đó và độ trễ không giải thích được hiện tượng này.",
      "Đúng: management account nằm ngoài phạm vi của SCP.",
      "Sai: SCP áp cho cả user lẫn role của member account, kể cả root user của account đó.",
      "Sai: SCP gắn được vào root, OU hoặc account.",
    ],
  },
  {
    id: "d1-31", d: 1, lvl: 2, // 1.1 1-3
    en: "A company is starting on AWS and expects to have more than 50 accounts. It needs a multi-account environment with centralized logging, single sign-on, and preconfigured guardrails. New accounts must be provisioned with the same baseline. Which solution requires the LEAST operational overhead?",
    vi: "Một công ty mới bắt đầu với AWS và dự kiến có hơn 50 account. Công ty cần môi trường nhiều account có log tập trung, single sign-on và guardrail cấu hình sẵn. Account mới phải được tạo với cùng một baseline. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Create accounts manually and configure AWS CloudTrail and IAM in each one", "Tạo account thủ công và cấu hình CloudTrail, IAM ở từng account"],
      ["Write AWS CloudFormation StackSets to build and maintain each component of the baseline in every account", "Viết CloudFormation StackSets để dựng và bảo trì từng thành phần của baseline ở mọi account"],
      ["Set up a landing zone with AWS Control Tower and provision accounts with Account Factory", "Dựng landing zone bằng AWS Control Tower và tạo account bằng Account Factory"],
      ["Use AWS Resource Access Manager to share a baseline with all accounts", "Dùng AWS RAM để chia sẻ baseline cho mọi account"],
    ],
    ans: [2],
    exp: "“Set up and govern a multi-account environment”, “guardrails”, “least operational overhead” → AWS Control Tower (landing zone, controls, Account Factory).",
    why: [
      "Sai: thủ công cho hơn 50 account là nhiều công nhất và dễ lệch cấu hình.",
      "Sai: làm được nhưng phải tự thiết kế và bảo trì toàn bộ, Control Tower đã làm sẵn.",
      "Đúng: Control Tower dựng sẵn log tập trung, Identity Center, controls và Account Factory.",
      "Sai: AWS RAM chia sẻ tài nguyên như subnet, không dựng baseline cho account.",
    ],
  },
  {
    id: "d1-32", d: 1, lvl: 1, // 1.1 1-3
    en: "A networking team owns a VPC in a central account. Application teams in other accounts of the same organization must launch their EC2 instances into subnets of that VPC while keeping the instances in their own accounts. Which solution meets these requirements?",
    vi: "Đội mạng sở hữu một VPC ở account trung tâm. Các đội ứng dụng ở account khác trong cùng organization cần tạo EC2 instance vào subnet của VPC đó, nhưng instance vẫn thuộc account của họ. Giải pháp nào đáp ứng?",
    opts: [
      ["Create a VPC peering connection from each application account", "Tạo VPC peering từ từng account ứng dụng"],
      ["Create an interface VPC endpoint in each application account", "Tạo interface VPC endpoint ở từng account ứng dụng"],
      ["Create cross-account IAM roles in the central account for the application teams to assume", "Tạo IAM role cross-account ở account trung tâm để các đội ứng dụng assume"],
      ["Share the subnets with the application accounts by using AWS Resource Access Manager", "Chia sẻ subnet cho các account ứng dụng bằng AWS RAM"],
    ],
    ans: [3],
    exp: "VPC sharing: AWS RAM chia sẻ subnet, account tham gia tạo tài nguyên của mình trong subnet được chia sẻ.",
    why: [
      "Sai: peering nối hai VPC khác nhau; yêu cầu là dùng chung một VPC.",
      "Sai: interface endpoint để gọi dịch vụ một cách riêng tư, không cho đặt instance vào VPC khác.",
      "Sai: assume role ở account trung tâm thì instance được tạo thuộc account trung tâm, không thuộc account ứng dụng.",
      "Đúng: subnet chia sẻ qua RAM cho phép account khác tạo instance của họ ngay trong đó.",
    ],
  },
  {
    id: "d1-33", d: 1, lvl: 2, // 1.1 1-3
    en: "A company's auditors require one tamper-resistant record of API activity for all accounts in an organization. Administrators of member accounts must not be able to stop or change the logging. Which solution meets these requirements?",
    vi: "Kiểm toán viên yêu cầu một bản ghi hoạt động API chống sửa đổi cho mọi account trong organization. Quản trị viên của member account không được dừng hay sửa việc ghi log. Giải pháp nào đáp ứng?",
    opts: [
      ["Create an organization trail in AWS CloudTrail that delivers logs to an S3 bucket in a dedicated logging account", "Tạo organization trail của CloudTrail, đẩy log vào S3 bucket ở account log riêng"],
      ["Ask each account to create its own trail and email the logs weekly", "Yêu cầu từng account tự tạo trail và gửi log qua email hằng tuần"],
      ["Enable VPC Flow Logs in every account and send them to Amazon CloudWatch Logs", "Bật VPC Flow Logs ở mọi account và gửi vào CloudWatch Logs"],
      ["Use the CloudTrail event history in each account", "Dùng Event history của CloudTrail ở từng account"],
    ],
    ans: [0],
    exp: "Một trail cho mọi account, member không sửa được → organization trail, log về bucket ở account log riêng.",
    why: [
      "Đúng: organization trail ghi cho management account và mọi member account, member account không sửa hay xóa được.",
      "Sai: trail riêng từng account thì admin của account đó tắt được, và email không phải kho log.",
      "Sai: Flow Logs ghi lưu lượng mạng, không ghi hoạt động API.",
      "Sai: Event history chỉ giữ 90 ngày, theo từng account và Region, không tập trung.",
    ],
  },
  {
    id: "d1-34", d: 1, lvl: 1, // 1.1 1-3
    en: "A company shares an S3 bucket with all accounts in its organization. Accounts are added and removed frequently. The company wants a bucket policy that does not need to change when accounts change. Which condition key should the policy use?",
    vi: "Một công ty chia sẻ một S3 bucket cho mọi account trong organization. Account được thêm bớt thường xuyên. Công ty muốn bucket policy không phải sửa khi danh sách account thay đổi. Policy nên dùng condition key nào?",
    opts: [
      ["aws:SourceIp", "aws:SourceIp"],
      ["aws:PrincipalOrgID", "aws:PrincipalOrgID"],
      ["aws:RequestedRegion", "aws:RequestedRegion"],
      ["aws:MultiFactorAuthPresent", "aws:MultiFactorAuthPresent"],
    ],
    ans: [1],
    exp: "aws:PrincipalOrgID so khớp ID của organization mà principal thuộc về, nên không cần liệt kê từng account ID.",
    why: [
      "Sai: SourceIp lọc theo địa chỉ IP nguồn, không biết principal thuộc organization nào.",
      "Đúng: mọi principal thuộc organization tự khớp điều kiện, account mới không cần sửa policy.",
      "Sai: RequestedRegion giới hạn Region của request, không liên quan tới account.",
      "Sai: điều kiện MFA không xác định được principal có thuộc organization hay không.",
    ],
  },
  {
    id: "d1-35", d: 1, lvl: 2, // 1.1 1-3
    en: "A solutions architect attaches an SCP that allows only Amazon S3 and Amazon EC2 actions to an OU and removes the FullAWSAccess policy from that OU. A user in an account of the OU has no IAM policies. What can the user do?",
    vi: "Solutions architect gắn một SCP chỉ cho phép action của S3 và EC2 vào một OU và gỡ policy FullAWSAccess khỏi OU đó. Một user trong account thuộc OU không có IAM policy nào. User làm được gì?",
    opts: [
      ["All Amazon S3 and Amazon EC2 actions", "Mọi action của S3 và EC2"],
      ["Only read actions for Amazon S3 and Amazon EC2", "Chỉ các action đọc của S3 và EC2"],
      ["Nothing, because SCPs do not grant permissions", "Không gì cả, vì SCP không cấp quyền"],
      ["Everything, because the user is not in the management account", "Mọi thứ, vì user không ở management account"],
    ],
    ans: [2],
    exp: "SCP chỉ đặt trần. User vẫn cần IAM policy cấp quyền; không có policy nào thì không làm được gì dù SCP cho phép.",
    why: [
      "Sai: SCP Allow chỉ nói “được phép tối đa đến đây”, không tự cấp quyền.",
      "Sai: SCP không biến thành quyền đọc; không có IAM policy là không có quyền.",
      "Đúng: thiếu identity-based policy thì mọi request bị implicit deny.",
      "Sai: là member account thì bị SCP giới hạn, và vẫn cần IAM policy mới có quyền.",
    ],
  },
  {
    id: "d1-36", d: 1, lvl: 1, // 1.1 1-3
    en: "A company uses AWS Control Tower. The compliance team wants to be notified when any account has an S3 bucket that allows public read access, without blocking any actions. Which type of control should the company enable?",
    vi: "Một công ty dùng AWS Control Tower. Đội compliance muốn được biết khi account nào có S3 bucket cho phép đọc public, nhưng không chặn hành động nào. Công ty nên bật loại control nào?",
    opts: [
      ["A preventive control, which is implemented with SCPs", "Preventive control, triển khai bằng SCP"],
      ["A proactive control, which is implemented with AWS CloudFormation hooks", "Proactive control, triển khai bằng CloudFormation hooks"],
      ["A permissions boundary on every role", "Permissions boundary trên mọi role"],
      ["A detective control, which is implemented with AWS Config rules", "Detective control, triển khai bằng AWS Config rules"],
    ],
    ans: [3],
    exp: "“Phát hiện, không chặn” → detective control. Trong Control Tower, detective control được triển khai bằng AWS Config rules.",
    why: [
      "Sai: preventive control chặn hành động, trái yêu cầu “không chặn”.",
      "Sai: proactive control từ chối tài nguyên không đạt trước khi tạo, cũng là chặn.",
      "Sai: permissions boundary giới hạn quyền của role, không phát hiện cấu hình bucket.",
      "Đúng: detective control đánh dấu tài nguyên không tuân thủ mà không ngăn hành động.",
    ],
  },
  {
    id: "d1-37", d: 1, lvl: 2, // 1.1 1-3
    en: "A company wants to prevent anyone in its member accounts, including account administrators, from disabling Amazon GuardDuty or deleting AWS CloudTrail trails. Which solution meets this requirement?",
    vi: "Một công ty muốn ngăn mọi người ở member account, kể cả quản trị viên account, tắt Amazon GuardDuty hoặc xóa trail của CloudTrail. Giải pháp nào đáp ứng?",
    opts: [
      ["Attach an SCP that denies the relevant GuardDuty and CloudTrail actions to the OUs", "Gắn SCP Deny các action liên quan của GuardDuty và CloudTrail vào các OU"],
      ["Create an Amazon EventBridge rule that sends an email to the security team when a trail is deleted", "Tạo EventBridge rule gửi email cho đội bảo mật khi trail bị xóa"],
      ["Enable MFA for all IAM users in the member accounts", "Bật MFA cho mọi IAM user ở member account"],
      ["Tag the trails and detectors with a tag that marks them as protected", "Gắn tag cho trail và detector để đánh dấu là được bảo vệ"],
    ],
    ans: [0],
    exp: "Chặn cả admin của account → SCP Deny. SCP áp cho mọi user, role của member account, kể cả root user.",
    why: [
      "Đúng: SCP Deny không bị IAM policy nào trong account ghi đè, kể cả AdministratorAccess.",
      "Sai: đây là thông báo sau sự việc, không ngăn được.",
      "Sai: MFA xác thực người dùng nhưng admin đã xác thực vẫn tắt được dịch vụ.",
      "Sai: tag tự nó không ngăn hành động nào nếu không có policy dựa trên tag.",
    ],
  },
  {
    id: "d1-38", d: 1, lvl: 1, // 1.1 1-3
    en: "A company wants to delegate the administration of Amazon GuardDuty and AWS Security Hub for the whole organization to its security team. The company follows the best practice of limiting use of the management account. What should a solutions architect do?",
    vi: "Một công ty muốn giao việc quản trị Amazon GuardDuty và AWS Security Hub của cả organization cho đội bảo mật. Công ty theo best practice hạn chế dùng management account. Solutions architect nên làm gì?",
    opts: [
      ["Give the security team IAM users in the management account", "Cấp IAM user ở management account cho đội bảo mật"],
      ["Register a dedicated security account as the delegated administrator for these services", "Đăng ký một account bảo mật riêng làm delegated administrator cho các dịch vụ này"],
      ["Enable the services separately in each account and let each team manage its own", "Bật dịch vụ riêng ở từng account và để mỗi đội tự quản"],
      ["Move all workloads into the management account so that the security team sees everything", "Chuyển mọi workload vào management account để đội bảo mật thấy hết"],
    ],
    ans: [1],
    exp: "Quản trị dịch vụ bảo mật cho cả organization mà không dùng management account → delegated administrator ở một member account (account Security).",
    why: [
      "Sai: đưa người vào management account trái best practice và SCP không bảo vệ account này.",
      "Đúng: delegated administrator quản lý dịch vụ cho mọi account từ account bảo mật.",
      "Sai: không có góc nhìn tập trung, đội bảo mật không quản trị được.",
      "Sai: trái ngược hẳn chiến lược nhiều account và best practice cho management account.",
    ],
  },
  {
    id: "d1-39", d: 1, lvl: 2, // 1.1 1-3
    en: "A company has a sandbox OU for experiments. Developers have administrator access in sandbox accounts. The company wants to prevent the launch of expensive GPU instance types in those accounts only. Which solution meets this requirement?",
    vi: "Một công ty có OU sandbox để thử nghiệm. Developer có quyền administrator trong account sandbox. Công ty muốn chặn việc tạo các loại instance GPU đắt tiền chỉ ở những account này. Giải pháp nào đáp ứng?",
    opts: [
      ["Attach an SCP to the organization root that denies all Amazon EC2 actions in every account", "Gắn SCP vào root của organization để cấm mọi action EC2 ở mọi account"],
      ["Create an AWS Budgets alert for the sandbox accounts", "Tạo cảnh báo AWS Budgets cho các account sandbox"],
      ["Attach an SCP to the sandbox OU that denies ec2:RunInstances for the GPU instance types", "Gắn SCP vào OU sandbox, Deny ec2:RunInstances với các loại instance GPU"],
      ["Remove the FullAWSAccess policy from the organization root", "Gỡ policy FullAWSAccess khỏi root của organization"],
    ],
    ans: [2],
    exp: "SCP gắn ở mức OU chỉ ảnh hưởng account trong OU đó; Deny kèm condition ec2:InstanceType chặn đúng loại instance cần cấm.",
    why: [
      "Sai: gắn ở root cấm EC2 trên mọi account, vượt xa yêu cầu.",
      "Sai: Budgets chỉ cảnh báo chi phí sau khi phát sinh, không chặn việc tạo instance.",
      "Đúng: phạm vi đúng OU sandbox, chặn đúng loại instance, admin của account không gỡ được.",
      "Sai: gỡ FullAWSAccess ở root làm mọi action ở mọi member account thất bại.",
    ],
  },
  {
    id: "d1-40", d: 1, lvl: 2, // 1.1 1-3
    en: "A company wants to remove the risk of compromised root user credentials in its 80 member accounts. Occasionally a root-only task, such as removing a bucket policy that denies all principals, is still needed. Which approach meets these requirements with the LEAST effort?",
    vi: "Một công ty muốn loại bỏ rủi ro lộ credential root ở 80 member account. Thỉnh thoảng vẫn cần một việc chỉ root làm được, như gỡ bucket policy đang Deny mọi principal. Cách nào đáp ứng với ít công sức nhất?",
    opts: [
      ["Store each root password and MFA device in a physical safe", "Cất mật khẩu root và thiết bị MFA của từng account trong két sắt"],
      ["Attach an SCP that denies all actions for the root user and never use root again", "Gắn SCP cấm mọi action của root user và không bao giờ dùng root nữa"],
      ["Create root user access keys and rotate them automatically", "Tạo access key cho root và xoay vòng tự động"],
      ["Enable centralized root access management in AWS Organizations and remove the root credentials of member accounts", "Bật quản lý root tập trung trong AWS Organizations và xóa credential root của member account"],
    ],
    ans: [3],
    exp: "Organizations hỗ trợ quản lý root tập trung: xóa credential root của member account và thực hiện tác vụ đặc quyền (như gỡ bucket policy lỗi) từ management account hoặc delegated administrator.",
    why: [
      "Sai: vẫn tồn tại 80 bộ credential phải bảo quản, tốn công và còn rủi ro.",
      "Sai: chặn hết root thì không còn cách làm việc chỉ root làm được.",
      "Sai: access key của root là thứ không nên tồn tại, xoay vòng không giảm rủi ro căn bản.",
      "Đúng: không còn credential root để lộ, việc đặc quyền vẫn làm được tập trung.",
    ],
  },
  {
    id: "d1-41", d: 1, lvl: 2, // 1.1 1-3
    en: "A company is designing its multi-account structure in AWS Organizations. Which practices should a solutions architect recommend? (Choose TWO.)",
    vi: "Một công ty đang thiết kế cấu trúc nhiều account trong AWS Organizations. Solutions architect nên đề xuất thực hành nào? (Chọn 2.)",
    opts: [
      ["Run production workloads in the management account to simplify billing", "Chạy workload production ở management account cho dễ tính hóa đơn"],
      ["Group accounts into OUs by function and apply SCPs at the OU level", "Nhóm account vào OU theo chức năng và áp SCP ở mức OU"],
      ["Attach untested SCPs directly to the organization root", "Gắn SCP chưa thử nghiệm thẳng vào root của organization"],
      ["Keep security logs in a dedicated account with restricted access", "Giữ log bảo mật ở một account riêng, hạn chế truy cập"],
      ["Use one account for development and production to reduce the number of accounts", "Dùng chung một account cho dev và production để giảm số account"],
    ],
    ans: [1, 3],
    exp: "Best practice nhiều account: management account không chạy workload, OU theo chức năng với SCP, account log riêng, thử SCP trên OU nhỏ trước khi áp rộng.",
    why: [
      "Sai: management account không bị SCP giới hạn, nên để gần như trống.",
      "Đúng: OU theo chức năng giúp áp guardrail đúng phạm vi và dễ quản lý.",
      "Sai: AWS khuyến nghị thử SCP kỹ trước khi gắn vào root để không khóa nhầm người dùng.",
      "Đúng: account log riêng làm log khó bị sửa bởi người quản trị workload.",
      "Sai: gộp dev và production làm mất ranh giới cô lập và tăng blast radius.",
    ],
  },
  {
    id: "d1-42", d: 1, lvl: 1, // 1.1 1-3
    en: "A company shares a transit gateway from its network account by using AWS RAM. Sharing with accounts inside the organization works immediately, but a partner account outside the organization cannot see the transit gateway. What is the MOST likely reason?",
    vi: "Một công ty chia sẻ transit gateway từ account mạng bằng AWS RAM. Chia sẻ cho account trong organization có hiệu lực ngay, nhưng account đối tác ngoài organization không thấy transit gateway. Lý do có khả năng nhất là gì?",
    opts: [
      ["The partner account has not accepted the resource share invitation", "Account đối tác chưa chấp nhận lời mời resource share"],
      ["AWS RAM cannot share resources with accounts outside an organization", "AWS RAM không chia sẻ được cho account ngoài organization"],
      ["Transit gateways can be shared only through VPC peering", "Transit gateway chỉ chia sẻ được qua VPC peering"],
      ["The partner must first pay the AWS RAM sharing fee", "Đối tác phải trả phí chia sẻ của AWS RAM trước"],
    ],
    ans: [0],
    exp: "Chia sẻ qua RAM cho account ngoài organization sẽ gửi lời mời; bên nhận phải chấp nhận mới dùng được. Trong organization (đã bật chia sẻ) thì không cần lời mời.",
    why: [
      "Đúng: account ngoài organization phải chấp nhận lời mời trước khi thấy tài nguyên.",
      "Sai: RAM chia sẻ được cho account bất kỳ theo account ID.",
      "Sai: transit gateway là loại tài nguyên chia sẻ qua RAM; peering là khái niệm khác.",
      "Sai: AWS RAM không tính thêm phí cho việc chia sẻ.",
    ],
  },
  {
    id: "d1-43", d: 1, lvl: 2, // 1.2 1-4
    en: "A three-tier web application runs in a VPC. The database tier must accept connections only from the application tier. The application tier scales in and out, so instance IP addresses change often. Which solution meets these requirements with the LEAST maintenance?",
    vi: "Một ứng dụng web ba tầng chạy trong VPC. Tầng database chỉ được nhận kết nối từ tầng ứng dụng. Tầng ứng dụng co giãn liên tục nên IP của instance thay đổi thường xuyên. Giải pháp nào đáp ứng với ít công bảo trì nhất?",
    opts: [
      ["Add each application instance's private IP address to the database security group", "Thêm IP private của từng instance ứng dụng vào security group của database"],
      ["Place the database in a public subnet and restrict access with a network ACL", "Đặt database ở public subnet và giới hạn bằng network ACL"],
      ["Reference the application tier's security group as the source in the database security group's inbound rule", "Dùng security group của tầng ứng dụng làm nguồn trong rule inbound của security group database"],
      ["Allow the entire VPC CIDR range in the database security group", "Cho phép toàn bộ dải CIDR của VPC trong security group của database"],
    ],
    ans: [2],
    exp: "Security group có thể tham chiếu security group khác làm nguồn. Instance mới của tầng ứng dụng mang cùng SG nên tự được phép, không phải sửa rule.",
    why: [
      "Sai: phải cập nhật rule mỗi lần Auto Scaling thêm bớt instance.",
      "Sai: database không nên ở public subnet, và NACL chỉ lọc theo CIDR.",
      "Đúng: tham chiếu SG theo sát thành viên của tầng ứng dụng mà không cần biết IP.",
      "Sai: mọi tài nguyên trong VPC đều tới được database, không còn là “chỉ tầng ứng dụng”.",
    ],
  },
  {
    id: "d1-44", d: 1, lvl: 1, // 1.2 1-4
    en: "A company's web servers are under attack from a small set of known IP addresses. The servers sit behind a Network Load Balancer in public subnets. The company needs to block these addresses immediately at the subnet level. What should a solutions architect do?",
    vi: "Web server của một công ty đang bị tấn công từ một nhóm nhỏ địa chỉ IP đã biết. Server nằm sau Network Load Balancer ở public subnet. Công ty cần chặn ngay các địa chỉ này ở mức subnet. Solutions architect nên làm gì?",
    opts: [
      ["Add deny rules for the IP addresses to the security group of the web servers", "Thêm rule deny cho các IP vào security group của web server"],
      ["Remove the internet gateway route from the public subnets", "Gỡ route tới internet gateway khỏi public subnet"],
      ["Enable VPC Flow Logs for the subnets", "Bật VPC Flow Logs cho các subnet"],
      ["Add inbound deny rules for the IP addresses to the network ACL of the subnets, with lower rule numbers than the allow rules", "Thêm rule deny inbound cho các IP vào network ACL của subnet, số rule nhỏ hơn rule allow"],
    ],
    ans: [3],
    exp: "Chặn IP cụ thể ở mức subnet → network ACL với rule deny. Security group không viết được rule deny. NACL xét theo số rule từ nhỏ đến lớn nên rule deny phải đứng trước.",
    why: [
      "Sai: security group không có rule deny, chỉ có rule cho phép.",
      "Sai: gỡ route làm cả website mất kết nối với mọi khách.",
      "Sai: Flow Logs chỉ ghi nhận lưu lượng, không chặn gì.",
      "Đúng: NACL hỗ trợ deny và áp cho cả subnet; số rule nhỏ được xét trước.",
    ],
  },
  {
    id: "d1-45", d: 1, lvl: 2, // 1.2 1-4
    en: "EC2 instances in private subnets across two Availability Zones must download operating system patches from the internet over IPv4. The internet must not be able to initiate connections to the instances. The solution must remain available if one Availability Zone fails. Which solution meets these requirements?",
    vi: "Các EC2 instance ở private subnet trên hai Availability Zone cần tải bản vá hệ điều hành từ internet qua IPv4. Internet không được chủ động kết nối tới instance. Giải pháp phải còn hoạt động khi một AZ gặp sự cố. Giải pháp nào đáp ứng?",
    opts: [
      ["Attach an internet gateway and assign public IP addresses to the instances", "Gắn internet gateway và gán IP public cho instance"],
      ["Create one NAT gateway in a single Availability Zone and route both private subnets to it", "Tạo một NAT gateway ở một AZ và route cả hai private subnet tới đó"],
      ["Create a NAT gateway in a public subnet of each Availability Zone and route each private subnet to the NAT gateway in its own zone", "Tạo NAT gateway ở public subnet của mỗi AZ và route mỗi private subnet tới NAT gateway cùng AZ"],
      ["Create an egress-only internet gateway and route the private subnets to it", "Tạo egress-only internet gateway và route private subnet tới đó"],
    ],
    ans: [2],
    exp: "Outbound IPv4 từ private subnet → NAT gateway. NAT gateway zonal nằm trong một AZ, nên để chịu lỗi AZ cần mỗi AZ một NAT gateway.",
    why: [
      "Sai: IP public cho phép internet chủ động kết nối vào instance.",
      "Sai: AZ chứa NAT gateway hỏng thì instance ở AZ còn lại mất đường ra internet.",
      "Đúng: mỗi AZ tự có đường ra, một AZ hỏng không ảnh hưởng AZ kia.",
      "Sai: egress-only internet gateway chỉ dành cho IPv6.",
    ],
  },
  {
    id: "d1-46", d: 1, lvl: 1, // 1.2 1-4
    en: "A company must give system administrators shell access to EC2 instances in private subnets. The security team requires that no inbound ports are open, no SSH keys are managed, and every session is logged. Which solution meets these requirements?",
    vi: "Một công ty cần cho quản trị viên truy cập shell vào EC2 instance ở private subnet. Đội bảo mật yêu cầu không mở cổng inbound nào, không quản lý SSH key và mọi phiên đều được ghi log. Giải pháp nào đáp ứng?",
    opts: [
      ["Deploy a bastion host in a public subnet and allow SSH from the corporate IP range", "Triển khai bastion host ở public subnet và cho SSH từ dải IP công ty"],
      ["Assign Elastic IP addresses to the instances and restrict port 22 to the corporate IP range with security groups", "Gán Elastic IP cho instance và giới hạn cổng 22 theo dải IP công ty bằng security group"],
      ["Create an AWS Site-to-Site VPN connection and use SSH with shared key pairs", "Tạo Site-to-Site VPN và dùng SSH với key pair dùng chung"],
      ["Use AWS Systems Manager Session Manager with session logging to Amazon S3 or CloudWatch Logs", "Dùng Session Manager của AWS Systems Manager, ghi log phiên vào S3 hoặc CloudWatch Logs"],
    ],
    ans: [3],
    exp: "“No inbound ports”, “no SSH keys”, “log sessions” → Session Manager: truy cập qua SSM Agent và IAM, không cần cổng inbound, bastion hay SSH key.",
    why: [
      "Sai: bastion vẫn mở cổng 22 và cần quản lý SSH key.",
      "Sai: mở cổng 22 ra internet và đưa instance private thành public.",
      "Sai: vẫn dùng SSH key, lại còn dùng chung nên không truy vết được.",
      "Đúng: Session Manager đáp ứng cả ba yêu cầu và phân quyền bằng IAM.",
    ],
  },
  {
    id: "d1-47", d: 1, lvl: 2, // 1.2 1-4
    en: "A solutions architect creates a custom network ACL for a public subnet and adds an inbound rule that allows TCP port 443 from 0.0.0.0/0. The security group of the web servers also allows port 443. Clients still cannot connect. What is the MOST likely cause?",
    vi: "Solutions architect tạo một network ACL riêng cho public subnet và thêm rule inbound cho phép TCP cổng 443 từ 0.0.0.0/0. Security group của web server cũng cho cổng 443. Client vẫn không kết nối được. Nguyên nhân có khả năng nhất là gì?",
    opts: [
      ["The network ACL has no outbound rule that allows the ephemeral port range for return traffic", "Network ACL chưa có rule outbound cho dải ephemeral port của lưu lượng trả về"],
      ["Security groups and network ACLs cannot be used on the same subnet", "Security group và network ACL không dùng chung trên một subnet được"],
      ["Network ACL rules take effect only after the instances are restarted", "Rule của network ACL chỉ có hiệu lực sau khi khởi động lại instance"],
      ["The security group needs an outbound rule for port 443", "Security group cần rule outbound cho cổng 443"],
    ],
    ans: [0],
    exp: "NACL là stateless: lưu lượng trả về không tự được phép. NACL tự tạo chặn mọi thứ cho tới khi thêm rule, nên cần rule outbound cho ephemeral port.",
    why: [
      "Đúng: thiếu rule outbound thì gói trả lời bị chặn ở NACL, client timeout.",
      "Sai: hai lớp này luôn hoạt động cùng nhau, đó là thiết kế nhiều lớp phòng thủ.",
      "Sai: rule NACL có hiệu lực ngay, không cần khởi động lại gì.",
      "Sai: security group là stateful, lưu lượng trả về tự được phép.",
    ],
  },
  {
    id: "d1-48", d: 1, lvl: 2, // 1.2 1-4
    en: "A company is designing a VPC for a public website with an Application Load Balancer, EC2 application servers, and an Amazon RDS database. Which design provides the BEST network segmentation?",
    vi: "Một công ty thiết kế VPC cho website công khai gồm Application Load Balancer, các EC2 application server và database Amazon RDS. Thiết kế nào phân đoạn mạng tốt nhất?",
    opts: [
      ["Place all components in public subnets and protect them with security groups", "Đặt mọi thành phần ở public subnet và bảo vệ bằng security group"],
      ["Place the load balancer in public subnets and the application servers and database in separate private subnets", "Đặt load balancer ở public subnet, application server và database ở các private subnet riêng"],
      ["Place the load balancer and the database in public subnets and place the application servers in private subnets", "Đặt load balancer và database ở public subnet, còn application server ở private subnet"],
      ["Place all components in one private subnet and attach an internet gateway to that subnet", "Đặt mọi thành phần trong một private subnet và gắn internet gateway vào subnet đó"],
    ],
    ans: [1],
    exp: "Chỉ thành phần cần nhận lưu lượng từ internet (ALB) nằm ở public subnet; ứng dụng và database ở private subnet, tách tầng.",
    why: [
      "Sai: server và database có đường ra vào internet trực tiếp, bề mặt tấn công lớn.",
      "Đúng: giảm bề mặt tấn công, mỗi tầng chỉ nhận lưu lượng từ tầng ngay trước nó.",
      "Sai: database không cần và không nên có đường trực tiếp từ internet.",
      "Sai: internet gateway gắn vào VPC chứ không vào subnet; và một subnet thì không tách tầng.",
    ],
  },
  {
    id: "d1-49", d: 1, lvl: 1, // 1.2 1-4
    en: "A security team needs to investigate which IP addresses have been sending traffic that is rejected by the security groups of a group of EC2 instances. Which solution provides this information?",
    vi: "Đội bảo mật cần điều tra những địa chỉ IP nào đã gửi lưu lượng bị security group của một nhóm EC2 instance từ chối. Giải pháp nào cung cấp thông tin này?",
    opts: [
      ["AWS CloudTrail management events", "Management event của AWS CloudTrail"],
      ["Amazon Inspector network reachability findings", "Finding network reachability của Amazon Inspector"],
      ["VPC Flow Logs published to Amazon CloudWatch Logs or Amazon S3", "VPC Flow Logs gửi vào CloudWatch Logs hoặc S3"],
      ["AWS Config configuration history of the security groups and network ACLs", "Lịch sử cấu hình security group và network ACL trong AWS Config"],
    ],
    ans: [2],
    exp: "VPC Flow Logs ghi thông tin lưu lượng IP tới và từ network interface, gồm nguồn, đích, cổng và kết quả ACCEPT hay REJECT.",
    why: [
      "Sai: CloudTrail ghi lời gọi API, không ghi gói tin mạng.",
      "Sai: Inspector cho biết cổng nào có thể tới được theo cấu hình, không ghi lưu lượng thật.",
      "Đúng: bản ghi REJECT trong flow log cho thấy IP nguồn của lưu lượng bị từ chối.",
      "Sai: Config cho thấy rule thay đổi thế nào, không cho thấy ai gửi lưu lượng.",
    ],
  },
  {
    id: "d1-50", d: 1, lvl: 1, // 1.2 1-4
    en: "A company has VPC A peered with VPC B, and VPC B peered with VPC C. Instances in VPC A cannot reach instances in VPC C. Route tables and security groups in VPC A and VPC C allow the traffic. What is the cause?",
    vi: "Một công ty có VPC A peering với VPC B, và VPC B peering với VPC C. Instance ở VPC A không tới được instance ở VPC C. Route table và security group ở VPC A và VPC C đều cho phép. Nguyên nhân là gì?",
    opts: [
      ["VPC peering works only between VPCs in the same account and Region", "VPC peering chỉ hoạt động giữa các VPC cùng account và cùng Region"],
      ["VPC peering requires a NAT gateway in the middle VPC", "VPC peering cần NAT gateway ở VPC giữa"],
      ["VPC peering connections are limited to two per VPC", "Mỗi VPC chỉ có tối đa hai kết nối peering"],
      ["VPC peering does not support transitive peering relationships", "VPC peering không hỗ trợ quan hệ transitive"],
    ],
    ans: [3],
    exp: "Peering không transitive: A–B và B–C không cho A tới C. Cần peering trực tiếp A–C hoặc dùng Transit Gateway.",
    why: [
      "Sai: peering hỗ trợ cả khác account lẫn khác Region.",
      "Sai: NAT gateway không làm lưu lượng đi xuyên qua kết nối peering được.",
      "Sai: không có giới hạn hai kết nối như vậy; đây không phải nguyên nhân.",
      "Đúng: lưu lượng không thể đi xuyên VPC trung gian qua peering.",
    ],
  },
  {
    id: "d1-51", d: 1, lvl: 2, // 1.2 1-4
    en: "A company connects 25 VPCs and its on-premises network. Production VPCs must not communicate with development VPCs, but both must reach a shared services VPC. Which solution meets these requirements with the LEAST operational overhead?",
    vi: "Một công ty kết nối 25 VPC và mạng on-premises. VPC production không được nói chuyện với VPC development, nhưng cả hai đều phải tới được VPC shared services. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Attach all VPCs to an AWS Transit Gateway and use separate transit gateway route tables to isolate the environments", "Gắn mọi VPC vào AWS Transit Gateway và dùng các route table riêng của transit gateway để tách môi trường"],
      ["Create a full mesh of VPC peering connections and use network ACLs to block unwanted traffic", "Tạo full mesh VPC peering và dùng network ACL chặn lưu lượng không mong muốn"],
      ["Create an interface VPC endpoint in each VPC for every other VPC", "Tạo interface VPC endpoint ở mỗi VPC cho từng VPC còn lại"],
      ["Assign public IP addresses to all instances and filter traffic with security groups", "Gán IP public cho mọi instance và lọc bằng security group"],
    ],
    ans: [0],
    exp: "Nhiều VPC + on-premises + cần tách định tuyến → Transit Gateway với nhiều route table (prod, dev, shared).",
    why: [
      "Đúng: một hub, định tuyến tập trung, route table riêng quyết định ai thấy ai.",
      "Sai: full mesh cho 25 VPC là hàng trăm kết nối và NACL phải bảo trì ở khắp nơi.",
      "Sai: interface endpoint phơi từng dịch vụ, không phải cách nối mạng tổng quát cho 25 VPC.",
      "Sai: đưa mọi thứ ra internet là ngược hẳn yêu cầu bảo mật.",
    ],
  },
  {
    id: "d1-52", d: 1, lvl: 1, // 1.2 1-4
    en: "A company's EC2 instances in a private subnet use IPv6 addresses. The instances must initiate outbound connections to the internet, but the internet must not initiate connections to them. Which component should a solutions architect add?",
    vi: "Các EC2 instance của một công ty ở private subnet dùng địa chỉ IPv6. Instance cần chủ động kết nối ra internet, nhưng internet không được chủ động kết nối tới chúng. Solutions architect nên thêm thành phần nào?",
    opts: [
      ["A virtual private gateway with route propagation", "Virtual private gateway có bật route propagation"],
      ["An egress-only internet gateway", "Egress-only internet gateway"],
      ["A gateway VPC endpoint", "Gateway VPC endpoint"],
      ["A VPC peering connection", "Kết nối VPC peering"],
    ],
    ans: [1],
    exp: "IPv6 chỉ đi ra, không cho đi vào → egress-only internet gateway. (NAT gateway là đáp án tương ứng cho IPv4.)",
    why: [
      "Sai: virtual private gateway là đầu VPN hoặc Direct Connect phía AWS, không ra internet.",
      "Đúng: cho IPv6 đi ra và chặn kết nối khởi tạo từ internet.",
      "Sai: gateway endpoint chỉ dẫn tới S3 và DynamoDB.",
      "Sai: peering nối hai VPC, không cung cấp đường ra internet.",
    ],
  },
  {
    id: "d1-53", d: 1, lvl: 1, // 1.2 1-4
    en: "Which statements correctly describe security groups and network ACLs? (Choose TWO.)",
    vi: "Phát biểu nào mô tả đúng về security group và network ACL? (Chọn 2.)",
    opts: [
      ["Security groups are stateless and require explicit rules for return traffic", "Security group là stateless và cần rule riêng cho lưu lượng trả về"],
      ["Network ACLs evaluate rules in order, starting with the lowest numbered rule", "Network ACL xét rule theo thứ tự, bắt đầu từ số rule nhỏ nhất"],
      ["Security groups support both allow rules and deny rules", "Security group hỗ trợ cả rule allow và rule deny"],
      ["Network ACLs are applied at the network interface level", "Network ACL áp ở mức network interface"],
      ["A security group rule can reference another security group as its source", "Rule của security group có thể dùng security group khác làm nguồn"],
    ],
    ans: [1, 4],
    exp: "Security group: stateful, chỉ có rule cho phép, áp ở network interface, tham chiếu được SG khác. NACL: stateless, allow và deny, áp ở subnet, xét theo số rule.",
    why: [
      "Sai: security group là stateful, lưu lượng trả về tự được phép.",
      "Đúng: NACL xét từ số nhỏ nhất và dừng ở rule đầu tiên khớp.",
      "Sai: security group không có rule deny; muốn deny phải dùng NACL.",
      "Sai: NACL áp ở mức subnet; security group mới áp ở network interface.",
      "Đúng: tham chiếu SG là cách chuẩn để cho phép lưu lượng giữa các tầng.",
    ],
  },
  {
    id: "d1-54", d: 1, lvl: 1, // 1.2 1-4
    en: "A company wants to analyze the full packet contents of traffic that reaches a set of EC2 instances by using a third-party intrusion detection appliance. Which AWS feature should the company use to send the traffic to the appliance?",
    vi: "Một công ty muốn phân tích toàn bộ nội dung gói tin của lưu lượng tới một nhóm EC2 instance bằng thiết bị phát hiện xâm nhập của bên thứ ba. Công ty nên dùng tính năng AWS nào để đưa lưu lượng tới thiết bị đó?",
    opts: [
      ["VPC Flow Logs", "VPC Flow Logs"],
      ["AWS CloudTrail data events", "Data event của AWS CloudTrail"],
      ["VPC Traffic Mirroring", "VPC Traffic Mirroring"],
      ["Amazon Route 53 Resolver query logging", "Query logging của Route 53 Resolver"],
    ],
    ans: [2],
    exp: "Cần nội dung gói tin → Traffic Mirroring sao chép lưu lượng từ network interface tới thiết bị phân tích. Flow Logs chỉ có metadata.",
    why: [
      "Sai: Flow Logs chỉ ghi metadata như IP, cổng, ACCEPT hay REJECT, không có nội dung gói.",
      "Sai: data event ghi lời gọi API trên dữ liệu, không phải gói tin mạng.",
      "Đúng: Traffic Mirroring gửi bản sao gói tin đầy đủ tới appliance.",
      "Sai: query logging chỉ ghi các truy vấn DNS.",
    ],
  },
  {
    id: "d1-55", d: 1, lvl: 2, // 1.2 1-5
    en: "EC2 instances in a private subnet need to read and write objects in Amazon S3. The company does not want this traffic to traverse the internet and wants the MOST cost-effective solution. What should a solutions architect do?",
    vi: "Các EC2 instance ở private subnet cần đọc và ghi object trên Amazon S3. Công ty không muốn lưu lượng này đi qua internet và muốn giải pháp tiết kiệm nhất. Solutions architect nên làm gì?",
    opts: [
      ["Create a gateway VPC endpoint for Amazon S3 and add it to the subnet's route table", "Tạo gateway VPC endpoint cho S3 và thêm vào route table của subnet"],
      ["Create a NAT gateway in a public subnet and route S3 traffic through it", "Tạo NAT gateway ở public subnet và route lưu lượng S3 qua đó"],
      ["Create an interface VPC endpoint for Amazon S3 in every Availability Zone of the VPC", "Tạo interface VPC endpoint cho S3 ở mọi AZ của VPC"],
      ["Create an AWS Site-to-Site VPN connection to Amazon S3", "Tạo kết nối Site-to-Site VPN tới Amazon S3"],
    ],
    ans: [0],
    exp: "S3 từ trong VPC, riêng tư, rẻ nhất → gateway endpoint: không tính thêm phí và lưu lượng không ra internet.",
    why: [
      "Đúng: gateway endpoint cho S3 không tính thêm phí và giữ lưu lượng trong mạng AWS.",
      "Sai: NAT gateway tính phí theo giờ và theo dữ liệu, và lưu lượng đi qua endpoint public của S3.",
      "Sai: hoạt động được nhưng interface endpoint tính phí theo giờ và dữ liệu, không phải rẻ nhất.",
      "Sai: không tạo được VPN tới S3; VPN nối mạng on-premises với VPC.",
    ],
  },
  {
    id: "d1-56", d: 1, lvl: 2, // 1.2 1-5
    en: "An application in private subnets with no internet access must call Amazon SQS and AWS Secrets Manager. Which solution provides private connectivity to these services?",
    vi: "Một ứng dụng ở private subnet không có đường ra internet cần gọi Amazon SQS và AWS Secrets Manager. Giải pháp nào cho kết nối riêng tư tới các dịch vụ này?",
    opts: [
      ["Create gateway VPC endpoints for both services", "Tạo gateway VPC endpoint cho cả hai dịch vụ"],
      ["Create interface VPC endpoints for both services", "Tạo interface VPC endpoint cho cả hai dịch vụ"],
      ["Create a VPC peering connection to the AWS service VPC", "Tạo VPC peering tới VPC của dịch vụ AWS"],
      ["Attach an internet gateway and add a default route", "Gắn internet gateway và thêm default route"],
    ],
    ans: [1],
    exp: "Gateway endpoint chỉ có cho S3 và DynamoDB. Các dịch vụ khác như SQS, Secrets Manager dùng interface endpoint (AWS PrivateLink).",
    why: [
      "Sai: gateway endpoint không hỗ trợ SQS và Secrets Manager.",
      "Đúng: interface endpoint đặt network interface có IP private trong subnet để gọi dịch vụ.",
      "Sai: không peering được với mạng nội bộ của dịch vụ AWS.",
      "Sai: cách này đưa lưu lượng ra internet, trái yêu cầu riêng tư.",
    ],
  },
  {
    id: "d1-57", d: 1, lvl: 2, // 1.2 1-5
    en: "A company stores confidential files in an S3 bucket. The files must be accessible only through a specific VPC endpoint, even for users who have valid IAM permissions. Which solution enforces this?",
    vi: "Một công ty lưu file mật trong một S3 bucket. File chỉ được truy cập qua một VPC endpoint cụ thể, kể cả với user có quyền IAM hợp lệ. Giải pháp nào ép được điều này?",
    opts: [
      ["Enable S3 Block Public Access on the bucket", "Bật S3 Block Public Access cho bucket"],
      ["Attach a security group to the bucket that allows only the CIDR range of the application VPC", "Gắn security group vào bucket, chỉ cho dải CIDR của VPC ứng dụng"],
      ["Add a bucket policy that denies requests unless aws:SourceVpce matches the endpoint ID", "Thêm bucket policy Deny request trừ khi aws:SourceVpce khớp ID của endpoint"],
      ["Enable default encryption with SSE-KMS on the bucket", "Bật default encryption SSE-KMS cho bucket"],
    ],
    ans: [2],
    exp: "“Bucket chỉ truy cập qua VPC endpoint” → bucket policy Deny với điều kiện aws:SourceVpce. Explicit Deny thắng mọi Allow của IAM.",
    why: [
      "Sai: Block Public Access chặn truy cập public, không chặn user hợp lệ đi từ internet.",
      "Sai: S3 bucket không gắn được security group.",
      "Đúng: Deny theo aws:SourceVpce chặn mọi request không đi qua endpoint chỉ định.",
      "Sai: mã hóa bảo vệ dữ liệu lưu trữ, không giới hạn đường truy cập.",
    ],
  },
  {
    id: "d1-58", d: 1, lvl: 2, // 1.2 1-5
    en: "A SaaS company hosts an application in its VPC. Customers must call the application privately from their own VPCs. Some customers use CIDR ranges that overlap with the SaaS company's VPC, and customers must not gain access to any other resource. Which solution meets these requirements?",
    vi: "Một công ty SaaS đặt ứng dụng trong VPC của mình. Khách hàng cần gọi ứng dụng một cách riêng tư từ VPC của họ. Một số khách dùng dải CIDR trùng với VPC của công ty SaaS, và khách không được chạm tới tài nguyên nào khác. Giải pháp nào đáp ứng?",
    opts: [
      ["Create VPC peering connections with each customer VPC", "Tạo VPC peering với VPC của từng khách"],
      ["Attach all customer VPCs to a shared transit gateway", "Gắn VPC của mọi khách vào một transit gateway dùng chung"],
      ["Expose the application through a public Application Load Balancer and an IP allow list", "Phơi ứng dụng qua Application Load Balancer public kèm allow list IP"],
      ["Create an AWS PrivateLink endpoint service in front of a Network Load Balancer", "Tạo endpoint service AWS PrivateLink đứng trước một Network Load Balancer"],
    ],
    ans: [3],
    exp: "Phơi đúng một dịch vụ cho VPC khác, CIDR trùng, không nối mạng → AWS PrivateLink (endpoint service sau NLB, khách tạo interface endpoint).",
    why: [
      "Sai: peering không hỗ trợ CIDR trùng nhau và mở đường giữa hai mạng.",
      "Sai: transit gateway cũng cần CIDR không trùng và nối cả mạng chứ không riêng một ứng dụng.",
      "Sai: lưu lượng đi qua internet, không phải kết nối riêng tư.",
      "Đúng: PrivateLink chỉ phơi ứng dụng, lưu lượng ở trong mạng AWS, CIDR trùng không ảnh hưởng.",
    ],
  },
  {
    id: "d1-59", d: 1, lvl: 2, // 1.2 1-5
    en: "A company uses a dedicated AWS Direct Connect connection for traffic between its data center and a VPC. A new compliance rule requires this traffic to be encrypted in transit with IPsec. Which solution meets the requirement while keeping the consistent performance of Direct Connect?",
    vi: "Một công ty dùng kết nối AWS Direct Connect dedicated cho lưu lượng giữa data center và VPC. Quy định compliance mới yêu cầu lưu lượng này phải được mã hóa khi truyền bằng IPsec. Giải pháp nào đáp ứng mà vẫn giữ hiệu năng ổn định của Direct Connect?",
    opts: [
      ["Establish an AWS Site-to-Site VPN connection over the Direct Connect connection", "Thiết lập Site-to-Site VPN chạy trên kết nối Direct Connect"],
      ["Do nothing, because Direct Connect encrypts traffic by default", "Không cần làm gì, vì Direct Connect mã hóa mặc định"],
      ["Replace Direct Connect with a VPN connection over the internet", "Thay Direct Connect bằng VPN qua internet"],
      ["Enable VPC Flow Logs on the virtual private gateway", "Bật VPC Flow Logs trên virtual private gateway"],
    ],
    ans: [0],
    exp: "Direct Connect không mã hóa mặc định. Chạy Site-to-Site VPN trên Direct Connect cho kết nối riêng được mã hóa IPsec.",
    why: [
      "Đúng: VPN trên Direct Connect kết hợp mã hóa IPsec với đường truyền riêng ổn định.",
      "Sai: Direct Connect không mã hóa lưu lượng theo mặc định.",
      "Sai: có mã hóa nhưng mất hiệu năng ổn định vì đi qua internet.",
      "Sai: Flow Logs chỉ ghi metadata lưu lượng, không mã hóa gì.",
    ],
  },
  {
    id: "d1-60", d: 1, lvl: 1, // 1.2 1-5
    en: "A company needs an encrypted private connection between its office and a VPC by the end of the week. Bandwidth needs are modest. Which solution should a solutions architect recommend?",
    vi: "Một công ty cần kết nối riêng có mã hóa giữa văn phòng và VPC trước cuối tuần. Nhu cầu băng thông khiêm tốn. Solutions architect nên đề xuất gì?",
    opts: [
      ["Order a dedicated AWS Direct Connect connection and enable MACsec encryption on it", "Đặt kết nối AWS Direct Connect dedicated và bật mã hóa MACsec trên đó"],
      ["Create an AWS Site-to-Site VPN connection to a virtual private gateway", "Tạo kết nối Site-to-Site VPN tới virtual private gateway"],
      ["Create a VPC peering connection with the office network", "Tạo VPC peering với mạng văn phòng"],
      ["Create a gateway VPC endpoint for the office network", "Tạo gateway VPC endpoint cho mạng văn phòng"],
    ],
    ans: [1],
    exp: "Cần nhanh, mã hóa, băng thông vừa phải → Site-to-Site VPN (IPsec qua internet). Direct Connect cần thời gian thi công đường truyền vật lý.",
    why: [
      "Sai: Direct Connect cần thời gian thiết lập đường vật lý, không kịp trong một tuần.",
      "Đúng: VPN dựng nhanh, mã hóa sẵn bằng IPsec, đủ cho băng thông khiêm tốn.",
      "Sai: peering chỉ nối VPC với VPC, không nối với mạng on-premises.",
      "Sai: gateway endpoint chỉ dẫn tới S3 và DynamoDB.",
    ],
  },
  {
    id: "d1-61", d: 1, lvl: 1, // 1.2 1-5
    en: "A company's employees work from home on laptops and need secure access to internal applications in a VPC. The company uses Active Directory for authentication and wants a managed solution. Which solution meets these requirements?",
    vi: "Nhân viên của một công ty làm việc tại nhà bằng laptop và cần truy cập an toàn vào ứng dụng nội bộ trong VPC. Công ty dùng Active Directory để xác thực và muốn một giải pháp managed. Giải pháp nào đáp ứng?",
    opts: [
      ["AWS Site-to-Site VPN with a customer gateway on each laptop", "Site-to-Site VPN với customer gateway trên từng laptop"],
      ["AWS Direct Connect to each employee's home", "AWS Direct Connect tới nhà từng nhân viên"],
      ["AWS Client VPN with Active Directory authentication", "AWS Client VPN với xác thực Active Directory"],
      ["A public Application Load Balancer in front of the internal applications", "Application Load Balancer public đứng trước các ứng dụng nội bộ"],
    ],
    ans: [2],
    exp: "Người dùng từ xa, từng thiết bị → AWS Client VPN: dịch vụ VPN managed dựa trên client, hỗ trợ xác thực Active Directory.",
    why: [
      "Sai: Site-to-Site VPN nối hai mạng qua thiết bị gateway, không dành cho từng laptop.",
      "Sai: Direct Connect là đường vật lý tới data center, không thực tế cho nhà riêng.",
      "Đúng: Client VPN là dịch vụ managed cho người dùng từ xa và tích hợp Active Directory.",
      "Sai: đưa ứng dụng nội bộ ra internet làm tăng bề mặt tấn công.",
    ],
  },
  {
    id: "d1-62", d: 1, lvl: 1, // 1.2 1-5
    en: "A company must restrict outbound traffic from its VPCs so that workloads can reach only an approved list of domain names. The company also wants managed intrusion prevention. Which solution meets these requirements?",
    vi: "Một công ty phải giới hạn lưu lượng đi ra từ các VPC để workload chỉ tới được một danh sách tên miền đã duyệt. Công ty cũng muốn có ngăn chặn xâm nhập dạng managed. Giải pháp nào đáp ứng?",
    opts: [
      ["Security groups with outbound rules that reference each approved domain name", "Security group với rule outbound tham chiếu từng tên miền đã duyệt"],
      ["Network ACLs with allow rules for each domain name", "Network ACL với rule allow cho từng tên miền"],
      ["AWS Shield Advanced on the NAT gateways", "AWS Shield Advanced trên các NAT gateway"],
      ["AWS Network Firewall with domain list rules and stateful rule groups", "AWS Network Firewall với rule theo danh sách tên miền và stateful rule group"],
    ],
    ans: [3],
    exp: "Lọc theo tên miền + IPS managed cho VPC → AWS Network Firewall (stateful, hỗ trợ rule tương thích Suricata và lọc theo domain).",
    why: [
      "Sai: security group chỉ nhận IP, CIDR, prefix list hoặc SG, không nhận tên miền.",
      "Sai: NACL chỉ lọc theo CIDR và cổng, không hiểu tên miền.",
      "Sai: Shield chống DDoS, không lọc lưu lượng đi ra.",
      "Đúng: Network Firewall lọc theo domain và có khả năng phát hiện, ngăn chặn xâm nhập.",
    ],
  },
  {
    id: "d1-63", d: 1, lvl: 2, // 1.2 1-5
    en: "A company's on-premises applications must access an S3 bucket privately over AWS Direct Connect without using public IP addresses. Which solution meets these requirements?",
    vi: "Ứng dụng on-premises của một công ty cần truy cập một S3 bucket một cách riêng tư qua AWS Direct Connect, không dùng IP public. Giải pháp nào đáp ứng?",
    opts: [
      ["Create an interface VPC endpoint for Amazon S3 and reach it through the Direct Connect private connection", "Tạo interface VPC endpoint cho S3 và đi tới đó qua kết nối riêng của Direct Connect"],
      ["Create a gateway VPC endpoint for Amazon S3 and route on-premises traffic to it", "Tạo gateway VPC endpoint cho S3 và route lưu lượng on-premises tới đó"],
      ["Create a NAT gateway and route on-premises traffic through it", "Tạo NAT gateway và route lưu lượng on-premises qua đó"],
      ["Enable S3 Transfer Acceleration on the bucket", "Bật S3 Transfer Acceleration cho bucket"],
    ],
    ans: [0],
    exp: "Gateway endpoint không dùng được từ on-premises. Interface endpoint có IP private trong VPC nên tới được qua Direct Connect hoặc VPN.",
    why: [
      "Đúng: interface endpoint là IP private trong VPC, mạng on-premises tới được qua Direct Connect.",
      "Sai: gateway endpoint chỉ phục vụ lưu lượng xuất phát từ trong VPC.",
      "Sai: NAT gateway đưa lưu lượng ra endpoint public của S3, dùng IP public.",
      "Sai: Transfer Acceleration tăng tốc qua edge trên internet, không phải đường riêng.",
    ],
  },
  {
    id: "d1-64", d: 1, lvl: 2, // 1.2 1-5
    en: "A company uses a gateway VPC endpoint for Amazon S3. The security team wants to make sure that instances in the VPC can use the endpoint only to reach the company's own buckets and cannot copy data to buckets in other accounts. What should a solutions architect do?",
    vi: "Một công ty dùng gateway VPC endpoint cho Amazon S3. Đội bảo mật muốn bảo đảm instance trong VPC chỉ dùng endpoint để tới bucket của công ty và không copy được dữ liệu sang bucket của account khác. Solutions architect nên làm gì?",
    opts: [
      ["Add outbound deny rules for the Amazon S3 IP ranges to the network ACL of the subnets", "Thêm rule deny outbound cho các dải IP của S3 vào network ACL của subnet"],
      ["Attach an endpoint policy that allows access only to the company's buckets", "Gắn endpoint policy chỉ cho phép truy cập bucket của công ty"],
      ["Enable S3 Versioning on the company's buckets", "Bật S3 Versioning cho bucket của công ty"],
      ["Replace the endpoint with a NAT gateway", "Thay endpoint bằng NAT gateway"],
    ],
    ans: [1],
    exp: "Giới hạn đích đi qua endpoint → endpoint policy. Đây là control chống data exfiltration qua VPC endpoint.",
    why: [
      "Sai: chặn S3 ở NACL làm instance mất luôn đường tới bucket của công ty.",
      "Đúng: endpoint policy giới hạn bucket nào được truy cập qua endpoint.",
      "Sai: Versioning bảo vệ khỏi xóa và ghi đè, không ngăn copy dữ liệu ra ngoài.",
      "Sai: NAT gateway mở đường tới mọi bucket trên internet, tệ hơn.",
    ],
  },
  {
    id: "d1-65", d: 1, lvl: 1, // 1.2 1-6
    en: "A company's public web application runs behind an Application Load Balancer. Security scans show attempts at SQL injection and cross-site scripting. The company wants to block these requests with the LEAST operational overhead. What should a solutions architect do?",
    vi: "Ứng dụng web công khai của một công ty chạy sau Application Load Balancer. Kết quả quét bảo mật cho thấy có các nỗ lực SQL injection và cross-site scripting. Công ty muốn chặn các request này với ít công vận hành nhất. Solutions architect nên làm gì?",
    opts: [
      ["Add deny rules for the attacker IP addresses to the network ACL of the load balancer subnets", "Thêm rule deny cho IP của kẻ tấn công vào network ACL của subnet chứa load balancer"],
      ["Subscribe to AWS Shield Advanced for the load balancer", "Đăng ký AWS Shield Advanced cho load balancer"],
      ["Enable Amazon GuardDuty in the account", "Bật Amazon GuardDuty cho account"],
      ["Associate an AWS WAF web ACL that uses AWS managed rule groups with the load balancer", "Gắn web ACL của AWS WAF dùng AWS managed rule group vào load balancer"],
    ],
    ans: [3],
    exp: "SQL injection, XSS là tấn công tầng 7 → AWS WAF. Managed rule group có sẵn rule cho các kiểu tấn công này nên ít công vận hành nhất.",
    why: [
      "Sai: kẻ tấn công đổi IP liên tục và NACL không đọc được nội dung request.",
      "Sai: Shield Advanced tập trung chống DDoS, không lọc SQL injection.",
      "Sai: GuardDuty phát hiện mối đe dọa, không chặn request HTTP.",
      "Đúng: WAF kiểm tra nội dung HTTP và managed rules chặn sẵn SQL injection, XSS.",
    ],
  },
  {
    id: "d1-66", d: 1, lvl: 1, // 1.2 1-6
    en: "An e-commerce company runs a revenue-critical site on Amazon CloudFront and Application Load Balancers. The company wants enhanced DDoS detection, access to AWS DDoS experts during an attack, and protection from scaling charges caused by an attack. Which solution meets these requirements?",
    vi: "Một công ty thương mại điện tử chạy website mang lại doanh thu chính trên CloudFront và các Application Load Balancer. Công ty muốn phát hiện DDoS nâng cao, được chuyên gia DDoS của AWS hỗ trợ khi bị tấn công và được bảo vệ khỏi chi phí scale do tấn công gây ra. Giải pháp nào đáp ứng?",
    opts: [
      ["Subscribe to AWS Shield Advanced and add the distributions and load balancers as protected resources", "Đăng ký AWS Shield Advanced và thêm distribution, load balancer làm tài nguyên được bảo vệ"],
      ["Rely on AWS Shield Standard, which is enabled automatically", "Dựa vào AWS Shield Standard vốn được bật tự động"],
      ["Deploy AWS Network Firewall in front of the load balancers", "Triển khai AWS Network Firewall trước các load balancer"],
      ["Enable Amazon Inspector for the web servers", "Bật Amazon Inspector cho các web server"],
    ],
    ans: [0],
    exp: "“DDoS experts”, “cost protection”, “enhanced detection” là dấu hiệu của Shield Advanced. Phải thêm từng tài nguyên vào diện bảo vệ.",
    why: [
      "Đúng: Shield Advanced cung cấp bảo vệ mở rộng, hỗ trợ chuyên gia và bảo vệ chi phí cho tài nguyên đã đăng ký.",
      "Sai: Shield Standard chỉ chống các kiểu DDoS phổ biến, không có hỗ trợ chuyên gia hay bảo vệ chi phí.",
      "Sai: Network Firewall lọc lưu lượng VPC, không phải dịch vụ chống DDoS có các quyền lợi trên.",
      "Sai: Inspector quét lỗ hổng phần mềm, không chống DDoS.",
    ],
  },
  {
    id: "d1-67", d: 1, lvl: 2, // 1.2 1-6
    en: "A company serves static content from an S3 bucket through Amazon CloudFront. Users must not be able to bypass CloudFront and access the bucket directly. The objects are encrypted with SSE-KMS. Which solution meets these requirements?",
    vi: "Một công ty phân phối nội dung tĩnh từ S3 bucket qua CloudFront. Người dùng không được đi vòng qua CloudFront để vào thẳng bucket. Object được mã hóa SSE-KMS. Giải pháp nào đáp ứng?",
    opts: [
      ["Make the bucket public and enable geo restriction on the distribution", "Để bucket public và bật geo restriction trên distribution"],
      ["Configure origin access control (OAC) and allow only the distribution in the bucket policy and the KMS key policy", "Cấu hình origin access control (OAC), chỉ cho distribution trong bucket policy và KMS key policy"],
      ["Enable S3 static website hosting and use the website endpoint as the origin", "Bật S3 static website hosting và dùng website endpoint làm origin"],
      ["Attach an AWS WAF web ACL to the S3 bucket", "Gắn web ACL của AWS WAF vào S3 bucket"],
    ],
    ans: [1],
    exp: "Chỉ CloudFront đọc được S3 → OAC (cách AWS khuyến nghị, hỗ trợ SSE-KMS). Bucket để private; key policy cho CloudFront dùng khóa.",
    why: [
      "Sai: bucket public thì ai cũng vào thẳng được, geo restriction chỉ áp ở CloudFront.",
      "Đúng: OAC ký request tới S3; bucket policy chỉ nhận distribution và OAC hỗ trợ SSE-KMS.",
      "Sai: website endpoint yêu cầu nội dung public, không giới hạn được chỉ CloudFront.",
      "Sai: WAF không gắn được vào S3 bucket.",
    ],
  },
  {
    id: "d1-68", d: 1, lvl: 1, // 1.2 1-6
    en: "A login API behind Amazon API Gateway receives thousands of requests per minute from individual IP addresses that try many passwords. The company wants to automatically block clients that exceed a request threshold. Which solution meets this requirement?",
    vi: "Một API đăng nhập sau Amazon API Gateway nhận hàng nghìn request mỗi phút từ các IP riêng lẻ đang thử nhiều mật khẩu. Công ty muốn tự động chặn client vượt ngưỡng request. Giải pháp nào đáp ứng?",
    opts: [
      ["Enable AWS CloudTrail data events for the API", "Bật data event của CloudTrail cho API"],
      ["Increase the account-level throttling limit of API Gateway for the Region and the stage", "Tăng giới hạn throttling mức account của API Gateway cho Region và stage"],
      ["Associate an AWS WAF web ACL with a rate-based rule with the API stage", "Gắn web ACL của AWS WAF có rate-based rule vào stage của API"],
      ["Move the API into a private subnet", "Chuyển API vào private subnet"],
    ],
    ans: [2],
    exp: "“Chặn nguồn gửi quá nhiều request” → rate-based rule của AWS WAF: đếm request theo nguồn và giới hạn khi vượt ngưỡng.",
    why: [
      "Sai: CloudTrail chỉ ghi log, không chặn.",
      "Sai: tăng giới hạn cho phép nhiều request hơn, ngược với mục tiêu.",
      "Đúng: rate-based rule đếm theo IP và tự chặn nguồn gửi quá nhanh.",
      "Sai: API công khai cho khách hàng không thể chỉ nằm trong mạng riêng.",
    ],
  },
  {
    id: "d1-69", d: 1, lvl: 2, // 1.2 1-6
    en: "A media company sells access to video courses. Each course consists of hundreds of HLS segment files delivered through Amazon CloudFront. Only paying subscribers may watch, and the company does not want to change the URLs of the files. Which solution meets these requirements?",
    vi: "Một công ty truyền thông bán quyền xem khóa học video. Mỗi khóa gồm hàng trăm file segment HLS phân phối qua CloudFront. Chỉ thuê bao trả phí được xem và công ty không muốn đổi URL của các file. Giải pháp nào đáp ứng?",
    opts: [
      ["Generate a CloudFront signed URL for every segment file", "Sinh CloudFront signed URL cho từng file segment"],
      ["Make the S3 bucket public and hide the URLs in the application", "Để S3 bucket public và giấu URL trong ứng dụng"],
      ["Use CloudFront geo restriction", "Dùng geo restriction của CloudFront"],
      ["Use CloudFront signed cookies", "Dùng CloudFront signed cookie"],
    ],
    ans: [3],
    exp: "Nhiều file bị hạn chế, không đổi URL → signed cookie. Signed URL hợp cho từng file riêng lẻ.",
    why: [
      "Sai: hàng trăm URL có chữ ký cho mỗi khóa là cồng kềnh và làm đổi URL.",
      "Sai: giấu URL không phải kiểm soát truy cập; ai biết URL đều xem được.",
      "Sai: geo restriction lọc theo quốc gia, không phân biệt thuê bao trả phí.",
      "Đúng: signed cookie cấp quyền cho nhiều file cùng lúc mà URL giữ nguyên.",
    ],
  },
  {
    id: "d1-70", d: 1, lvl: 2, // 1.2 1-6
    en: "A company has 60 accounts in AWS Organizations. Every Application Load Balancer, including ones created in the future, must have the same AWS WAF rules. Which solution meets this requirement with the LEAST operational overhead?",
    vi: "Một công ty có 60 account trong AWS Organizations. Mọi Application Load Balancer, kể cả cái tạo trong tương lai, phải có cùng bộ rule AWS WAF. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Create an AWS Firewall Manager policy for AWS WAF that applies to all accounts", "Tạo policy AWS WAF trong AWS Firewall Manager áp cho mọi account"],
      ["Send a web ACL template to each account owner and ask them to deploy it to every load balancer", "Gửi mẫu web ACL cho chủ từng account và nhờ họ triển khai cho mọi load balancer"],
      ["Attach an SCP that requires a web ACL on every load balancer", "Gắn SCP bắt buộc mọi load balancer phải có web ACL"],
      ["Enable AWS Shield Standard in every account", "Bật AWS Shield Standard ở mọi account"],
    ],
    ans: [0],
    exp: "Áp rule WAF tập trung cho nhiều account và tự áp cho tài nguyên mới → AWS Firewall Manager.",
    why: [
      "Đúng: Firewall Manager triển khai web ACL cho mọi account và tự gắn vào tài nguyên mới.",
      "Sai: phụ thuộc từng chủ account, dễ sót và không tự áp cho ALB mới.",
      "Sai: SCP chỉ cho phép hoặc cấm action, không tự gắn web ACL vào load balancer.",
      "Sai: Shield Standard đã tự động có và không cung cấp rule WAF.",
    ],
  },
  {
    id: "d1-71", d: 1, lvl: 2, // 1.2 1-6
    en: "A company must apply AWS WAF rules to a TCP-based web application that is fronted by a Network Load Balancer. The application serves HTTPS traffic. Which change allows the company to use AWS WAF?",
    vi: "Một công ty cần áp rule AWS WAF cho một ứng dụng web đang đứng sau Network Load Balancer. Ứng dụng phục vụ lưu lượng HTTPS. Thay đổi nào cho phép công ty dùng AWS WAF?",
    opts: [
      ["Associate the web ACL directly with the Network Load Balancer", "Gắn web ACL trực tiếp vào Network Load Balancer"],
      ["Place an Amazon CloudFront distribution in front of the application and associate the web ACL with the distribution", "Đặt một CloudFront distribution phía trước ứng dụng và gắn web ACL vào distribution"],
      ["Associate the web ACL with the security group of the targets", "Gắn web ACL vào security group của các target"],
      ["Associate the web ACL with the VPC", "Gắn web ACL vào VPC"],
    ],
    ans: [1],
    exp: "WAF gắn được vào CloudFront, ALB, API Gateway REST API, AppSync, Cognito user pool… nhưng không gắn trực tiếp vào NLB. Đặt CloudFront (hoặc ALB) phía trước.",
    why: [
      "Sai: Network Load Balancer không nằm trong các loại tài nguyên AWS WAF bảo vệ.",
      "Đúng: CloudFront là tài nguyên được WAF hỗ trợ và có thể đứng trước origin tùy ý.",
      "Sai: web ACL không gắn vào security group.",
      "Sai: web ACL không gắn ở mức VPC.",
    ],
  },
  {
    id: "d1-72", d: 1, lvl: 1, // 1.2 1-6
    en: "Because of licensing rules, a company must prevent users in two specific countries from accessing content that is delivered through an Amazon CloudFront distribution. Which solution requires the LEAST effort?",
    vi: "Vì quy định bản quyền, một công ty phải ngăn người dùng ở hai quốc gia cụ thể truy cập nội dung phân phối qua một CloudFront distribution. Giải pháp nào ít công sức nhất?",
    opts: [
      ["Add the published IP ranges of both countries to a network ACL in the origin VPC", "Thêm các dải IP công bố của hai quốc gia vào network ACL ở VPC của origin"],
      ["Create Amazon Route 53 latency-based routing records", "Tạo bản ghi latency-based routing trên Route 53"],
      ["Enable CloudFront geographic restrictions for the two countries", "Bật geographic restriction của CloudFront cho hai quốc gia"],
      ["Use CloudFront signed URLs for all content", "Dùng CloudFront signed URL cho mọi nội dung"],
    ],
    ans: [2],
    exp: "Chặn theo quốc gia trên CloudFront → geo restriction (geo blocking), cấu hình sẵn có của distribution.",
    why: [
      "Sai: NACL không áp cho CloudFront và danh sách IP theo quốc gia rất lớn, đổi liên tục.",
      "Sai: latency routing chọn Region gần nhất, không chặn ai.",
      "Đúng: geo restriction chặn người dùng theo vị trí địa lý chỉ bằng cấu hình.",
      "Sai: signed URL kiểm soát theo quyền người dùng, không theo quốc gia, và phải sửa ứng dụng.",
    ],
  },
  {
    id: "d1-73", d: 1, lvl: 1, // 1.2 1-6
    en: "A solutions architect is designing an architecture that must be resilient to DDoS attacks. Which design choices help reduce the impact of such attacks? (Choose TWO.)",
    vi: "Solutions architect thiết kế một kiến trúc phải chịu được tấn công DDoS. Lựa chọn thiết kế nào giúp giảm tác động của các cuộc tấn công đó? (Chọn 2.)",
    opts: [
      ["Serve the application through Amazon CloudFront and Amazon Route 53", "Phân phối ứng dụng qua CloudFront và Route 53"],
      ["Assign public IP addresses to all application and database servers", "Gán IP public cho mọi application server và database server"],
      ["Run the application on a single large EC2 instance", "Chạy ứng dụng trên một EC2 instance lớn duy nhất"],
      ["Place EC2 instances in an Auto Scaling group behind a load balancer in private subnets", "Đặt EC2 instance trong Auto Scaling group sau load balancer, ở private subnet"],
      ["Open all ports in security groups so that legitimate traffic is never blocked", "Mở mọi cổng trong security group để không chặn nhầm lưu lượng hợp lệ"],
    ],
    ans: [0, 3],
    exp: "Chống DDoS: dùng dịch vụ edge để hấp thụ tấn công xa origin, giảm bề mặt tấn công (private subnet, chỉ lộ load balancer) và co giãn để hấp thụ tải.",
    why: [
      "Đúng: dịch vụ edge có quy mô lớn, hấp thụ và lọc tấn công trước khi tới origin.",
      "Sai: IP public cho mọi server làm tăng bề mặt tấn công.",
      "Sai: một instance là single point of failure, không hấp thụ được tải tăng đột biến.",
      "Đúng: giảm bề mặt tấn công và có thể scale để chịu lưu lượng tăng.",
      "Sai: mở mọi cổng làm bề mặt tấn công lớn nhất có thể.",
    ],
  },
  {
    id: "d1-74", d: 1, lvl: 2, // 1.2 1-6
    en: "A company uses Amazon CloudFront in front of an Application Load Balancer origin. AWS WAF is attached to the distribution. The security team discovers that attackers send requests directly to the load balancer's DNS name to avoid AWS WAF. What should a solutions architect do?",
    vi: "Một công ty dùng CloudFront trước origin là Application Load Balancer. AWS WAF gắn ở distribution. Đội bảo mật phát hiện kẻ tấn công gửi request thẳng tới tên DNS của load balancer để né WAF. Solutions architect nên làm gì?",
    opts: [
      ["Enable CloudFront access logging", "Bật access log của CloudFront"],
      ["Change the load balancer to an internal load balancer in private subnets without other changes", "Đổi load balancer thành internal ở private subnet mà không thay đổi gì khác"],
      ["Increase the size of the EC2 instances behind the load balancer", "Tăng kích cỡ EC2 instance sau load balancer"],
      ["Restrict the load balancer's security group to the CloudFront managed prefix list and require a secret custom header from CloudFront", "Giới hạn security group của load balancer theo managed prefix list của CloudFront và yêu cầu custom header bí mật từ CloudFront"],
    ],
    ans: [3],
    exp: "Ngăn đi vòng qua CloudFront tới ALB: chỉ nhận lưu lượng từ dải IP của CloudFront (managed prefix list) và kiểm tra custom header do distribution của bạn thêm vào.",
    why: [
      "Sai: log chỉ ghi nhận, không chặn request đi thẳng tới ALB.",
      "Sai: chỉ đổi thành internal thì CloudFront cũng không tới được origin theo cấu hình hiện tại.",
      "Sai: instance lớn hơn không ngăn việc né WAF.",
      "Đúng: prefix list chặn nguồn ngoài CloudFront, custom header bảo đảm request đến từ đúng distribution của công ty.",
    ],
  },
  {
    id: "d1-75", d: 1, lvl: 1, // 1.2 1-7
    en: "A startup is building a mobile app. Users must be able to sign up, sign in with email or with their Google accounts, and reset their passwords. The startup wants to avoid building and operating its own user directory. Which solution meets these requirements?",
    vi: "Một startup đang xây ứng dụng mobile. Người dùng cần đăng ký, đăng nhập bằng email hoặc tài khoản Google và đặt lại mật khẩu. Startup không muốn tự xây và vận hành thư mục người dùng. Giải pháp nào đáp ứng?",
    opts: [
      ["An Amazon Cognito user pool", "Một Amazon Cognito user pool"],
      ["An IAM user for each app user", "Mỗi người dùng app một IAM user"],
      ["AWS IAM Identity Center", "AWS IAM Identity Center"],
      ["AWS Directory Service Simple AD", "Simple AD của AWS Directory Service"],
    ],
    ans: [0],
    exp: "Đăng ký, đăng nhập cho người dùng ứng dụng, có social login → Cognito user pool.",
    why: [
      "Đúng: user pool là thư mục người dùng managed, hỗ trợ đăng ký, đăng nhập và social provider.",
      "Sai: IAM user dành cho người quản trị AWS, không dành cho khách hàng của ứng dụng.",
      "Sai: Identity Center dành cho nhân viên truy cập AWS account và ứng dụng doanh nghiệp.",
      "Sai: Simple AD là directory kiểu Active Directory, không có đăng ký tự phục vụ hay social login.",
    ],
  },
  {
    id: "d1-76", d: 1, lvl: 1, // 1.2 1-7
    en: "Users of a mobile game sign in through an Amazon Cognito user pool. The app must upload screenshots directly to an S3 bucket by using AWS credentials that are scoped to each user. Which solution meets this requirement?",
    vi: "Người dùng một game mobile đăng nhập qua Cognito user pool. App cần upload ảnh chụp màn hình thẳng lên S3 bucket bằng credential AWS giới hạn theo từng người dùng. Giải pháp nào đáp ứng?",
    opts: [
      ["Embed an IAM user's access keys in the app", "Nhúng access key của một IAM user vào app"],
      ["Use a Cognito identity pool to exchange the user pool token for temporary AWS credentials", "Dùng Cognito identity pool để đổi token của user pool lấy credential AWS tạm thời"],
      ["Make the bucket publicly writable", "Cho bucket ghi public"],
      ["Add each user to an IAM group with S3 permissions", "Thêm từng người dùng vào IAM group có quyền S3"],
    ],
    ans: [1],
    exp: "User pool xác thực; để gọi thẳng dịch vụ AWS cần credential AWS → identity pool đổi token lấy credential tạm thời gắn với IAM role.",
    why: [
      "Sai: access key nhúng trong app bị trích ra dễ dàng và là credential dài hạn dùng chung.",
      "Đúng: identity pool cấp credential tạm thời, quyền hạn chế, theo từng danh tính.",
      "Sai: ai cũng ghi được vào bucket, không có kiểm soát theo người dùng.",
      "Sai: người dùng của user pool không phải IAM user nên không vào IAM group được.",
    ],
  },
  {
    id: "d1-77", d: 1, lvl: 1, // 1.2 1-7
    en: "An application on Amazon ECS connects to an Amazon Aurora MySQL database. The security team requires that the database password is stored securely and rotated automatically every 30 days without application downtime. Which solution meets these requirements with the LEAST operational overhead?",
    vi: "Một ứng dụng trên Amazon ECS kết nối tới database Aurora MySQL. Đội bảo mật yêu cầu mật khẩu database được lưu an toàn và tự động rotation mỗi 30 ngày, không gây gián đoạn ứng dụng. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Store the password as a SecureString in Parameter Store and write a script to change it", "Lưu mật khẩu dạng SecureString trong Parameter Store và viết script để đổi"],
      ["Store the password in an encrypted S3 object and update it manually", "Lưu mật khẩu trong một object S3 mã hóa và cập nhật thủ công"],
      ["Store the password in AWS Secrets Manager and enable automatic rotation", "Lưu mật khẩu trong AWS Secrets Manager và bật automatic rotation"],
      ["Store the password in the ECS task definition as an environment variable", "Lưu mật khẩu trong task definition của ECS dưới dạng biến môi trường"],
    ],
    ans: [2],
    exp: "“Store and rotate automatically” cho credential database → Secrets Manager: rotation theo lịch có sẵn cho RDS và Aurora.",
    why: [
      "Sai: Parameter Store không có rotation sẵn, phải tự viết và bảo trì script.",
      "Sai: cập nhật thủ công không phải rotation tự động.",
      "Đúng: Secrets Manager tự rotation theo lịch và ứng dụng luôn đọc giá trị mới nhất.",
      "Sai: biến môi trường lộ trong task definition dạng văn bản và không rotation được.",
    ],
  },
  {
    id: "d1-78", d: 1, lvl: 2, // 1.2 1-7
    en: "A company stores non-sensitive application settings and a few encrypted values for several microservices. The values do not need rotation. The company wants hierarchical names and the LOWEST cost. Which solution should a solutions architect choose?",
    vi: "Một công ty lưu thiết lập ứng dụng không nhạy cảm và vài giá trị mã hóa cho một số microservice. Các giá trị không cần rotation. Công ty muốn đặt tên theo phân cấp và chi phí thấp nhất. Solutions architect nên chọn gì?",
    opts: [
      ["AWS Secrets Manager", "AWS Secrets Manager"],
      ["AWS CloudHSM", "AWS CloudHSM"],
      ["An Amazon DynamoDB table encrypted with a customer managed key", "Bảng DynamoDB mã hóa bằng customer managed key"],
      ["AWS Systems Manager Parameter Store standard parameters", "Standard parameter của AWS Systems Manager Parameter Store"],
    ],
    ans: [3],
    exp: "Cấu hình + vài giá trị mã hóa, không cần rotation, rẻ nhất → Parameter Store: standard parameter không tính thêm phí, có SecureString và tên phân cấp.",
    why: [
      "Sai: Secrets Manager tính phí theo secret; tính năng rotation ở đây không cần.",
      "Sai: CloudHSM là HSM dành riêng để quản lý khóa, không phải kho cấu hình và đắt.",
      "Sai: phải tự xây và trả phí cho bảng, khóa; không có sẵn mô hình tham số phân cấp.",
      "Đúng: Parameter Store đáp ứng phân cấp, SecureString và không thêm phí với standard parameter.",
    ],
  },
  {
    id: "d1-79", d: 1, lvl: 1, // 1.2 1-7
    en: "A company wants its application on EC2 instances to connect to an Amazon RDS for PostgreSQL database without storing any database password. Which solution meets this requirement?",
    vi: "Một công ty muốn ứng dụng trên EC2 kết nối tới database Amazon RDS for PostgreSQL mà không lưu bất kỳ mật khẩu database nào. Giải pháp nào đáp ứng?",
    opts: [
      ["Enable IAM database authentication and let the instance role generate authentication tokens", "Bật IAM database authentication và để instance role sinh authentication token"],
      ["Store the password in the instance user data", "Lưu mật khẩu trong user data của instance"],
      ["Enable encryption at rest on the DB instance", "Bật mã hóa at rest cho DB instance"],
      ["Place the DB instance in a public subnet with a security group that allows only the instances", "Đặt DB instance ở public subnet với security group chỉ cho các instance"],
    ],
    ans: [0],
    exp: "“No database password” với RDS MySQL, MariaDB, PostgreSQL → IAM database authentication: dùng token có thời hạn 15 phút thay cho mật khẩu.",
    why: [
      "Đúng: ứng dụng dùng role để xin token ngắn hạn, không có mật khẩu nào được lưu.",
      "Sai: user data vẫn là nơi lưu mật khẩu, lại ở dạng dễ đọc.",
      "Sai: mã hóa at rest bảo vệ dữ liệu trên đĩa, không thay đổi cách xác thực.",
      "Sai: vị trí mạng không loại bỏ nhu cầu mật khẩu và public subnet còn kém an toàn hơn.",
    ],
  },
  {
    id: "d1-80", d: 1, lvl: 1, // 1.2 1-7
    en: "A REST API on Amazon API Gateway must accept requests only from callers that present a token issued by a third-party identity system. The token format is proprietary and requires custom validation logic. Which API Gateway feature should a solutions architect use?",
    vi: "Một REST API trên Amazon API Gateway chỉ được nhận request từ bên gọi có token do một hệ thống danh tính bên thứ ba cấp. Định dạng token là riêng và cần logic kiểm tra tùy chỉnh. Solutions architect nên dùng tính năng nào của API Gateway?",
    opts: [
      ["API keys with a usage plan", "API key kèm usage plan"],
      ["A Lambda authorizer", "Lambda authorizer"],
      ["A Cognito user pool authorizer", "Cognito user pool authorizer"],
      ["IAM authorization", "Phân quyền bằng IAM"],
    ],
    ans: [1],
    exp: "Logic xác thực tùy chỉnh, token bên thứ ba → Lambda authorizer.",
    why: [
      "Sai: API key dùng để đo đếm và giới hạn tốc độ, không phải cơ chế xác thực.",
      "Đúng: Lambda authorizer chạy code của bạn để kiểm tra token rồi trả về policy cho phép hay từ chối.",
      "Sai: Cognito authorizer chỉ kiểm tra token do user pool của Cognito cấp.",
      "Sai: IAM authorization yêu cầu bên gọi ký request bằng credential AWS.",
    ],
  },
  {
    id: "d1-81", d: 1, lvl: 2, // 1.2 1-7
    en: "An internal web application runs on EC2 instances behind an Application Load Balancer with an HTTPS listener. Employees must sign in with the company's OIDC-compliant identity provider before they reach the application. The company wants to avoid changing application code. What should a solutions architect do?",
    vi: "Một ứng dụng web nội bộ chạy trên EC2 sau Application Load Balancer có HTTPS listener. Nhân viên phải đăng nhập bằng identity provider tuân thủ OIDC của công ty trước khi tới ứng dụng. Công ty không muốn sửa code ứng dụng. Solutions architect nên làm gì?",
    opts: [
      ["Add an AWS WAF rate-based rule to the load balancer", "Thêm rate-based rule của AWS WAF vào load balancer"],
      ["Create IAM users for all employees and require signed requests with access keys from the browser", "Tạo IAM user cho mọi nhân viên và yêu cầu request ký bằng access key từ trình duyệt"],
      ["Configure an authenticate action on the listener rule that uses the OIDC identity provider", "Cấu hình action authenticate trên rule của listener, dùng identity provider OIDC"],
      ["Replace the load balancer with a Network Load Balancer", "Thay load balancer bằng Network Load Balancer"],
    ],
    ans: [2],
    exp: "ALB có thể xác thực người dùng qua IdP tuân thủ OIDC hoặc Cognito user pool trên HTTPS listener, ứng dụng phía sau không cần code đăng nhập.",
    why: [
      "Sai: rate-based rule giới hạn tốc độ request, không xác thực người dùng.",
      "Sai: access key không dùng cho đăng nhập ứng dụng web và là credential dài hạn.",
      "Đúng: ALB lo toàn bộ luồng đăng nhập OIDC trước khi chuyển request tới ứng dụng.",
      "Sai: NLB hoạt động ở tầng 4, không có tính năng xác thực người dùng.",
    ],
  },
  {
    id: "d1-82", d: 1, lvl: 1, // 1.2 1-7
    en: "A penetration test shows that a server-side request forgery (SSRF) flaw in a web application on EC2 could be used to steal the instance role's credentials from the instance metadata service. Which action reduces this risk?",
    vi: "Một đợt kiểm thử xâm nhập cho thấy lỗ hổng server-side request forgery (SSRF) trong ứng dụng web trên EC2 có thể bị lợi dụng để lấy trộm credential của instance role từ instance metadata service. Hành động nào giảm rủi ro này?",
    opts: [
      ["Store the role's credentials in a file instead of using the metadata service", "Lưu credential của role vào file thay vì dùng metadata service"],
      ["Enable detailed monitoring on the instances", "Bật detailed monitoring cho instance"],
      ["Move the instances to a public subnet", "Chuyển instance sang public subnet"],
      ["Require Instance Metadata Service Version 2 (IMDSv2) on the instances", "Bắt buộc Instance Metadata Service Version 2 (IMDSv2) trên instance"],
    ],
    ans: [3],
    exp: "IMDSv2 dùng request theo phiên: phải lấy session token trước, làm phần lớn kiểu tấn công SSRF đơn giản không lấy được credential.",
    why: [
      "Sai: credential trong file là dài hạn và còn dễ bị đọc trộm hơn.",
      "Sai: detailed monitoring chỉ tăng tần suất metric, không bảo vệ metadata.",
      "Sai: public subnet làm instance lộ nhiều hơn, không giảm rủi ro.",
      "Đúng: IMDSv2 yêu cầu session token nên request giả mạo qua SSRF khó truy cập metadata.",
    ],
  },
  {
    id: "d1-83", d: 1, lvl: 2, // 1.2 1-7
    en: "A company runs the same application in two AWS Regions for disaster recovery. Both deployments must read the same database credentials, and the credentials must stay available if one Region fails. Which solution requires the LEAST effort?",
    vi: "Một công ty chạy cùng một ứng dụng ở hai Region để disaster recovery. Cả hai nơi phải đọc cùng một bộ credential database, và credential phải còn dùng được khi một Region gặp sự cố. Giải pháp nào ít công sức nhất?",
    opts: [
      ["Create a secret in AWS Secrets Manager and replicate it to the second Region", "Tạo secret trong AWS Secrets Manager và nhân bản sang Region thứ hai"],
      ["Store the credentials in the AMI that both Regions use", "Lưu credential trong AMI mà cả hai Region dùng"],
      ["Create a customer managed KMS key in each Region and email the credentials to both teams", "Tạo customer managed KMS key ở mỗi Region và gửi credential qua email cho hai đội"],
      ["Store the credentials in an S3 bucket in one Region and read it from both Regions", "Lưu credential trong S3 bucket ở một Region và đọc từ cả hai Region"],
    ],
    ans: [0],
    exp: "Secrets Manager hỗ trợ nhân bản secret sang nhiều Region (multi-Region secret), ứng dụng ở mỗi Region đọc bản tại chỗ.",
    why: [
      "Đúng: secret được nhân bản và đồng bộ sang Region khác, mỗi Region đọc bản cục bộ.",
      "Sai: credential nằm trong AMI là ghi cứng, lộ cho ai dùng AMI và không cập nhật được.",
      "Sai: email không phải kênh an toàn và không có cơ chế đồng bộ.",
      "Sai: bucket ở một Region là điểm phụ thuộc duy nhất khi Region đó gặp sự cố.",
    ],
  },
  {
    id: "d1-84", d: 1, lvl: 1, // 1.2 1-7
    en: "A solutions architect reviews an application for credential security. Which changes improve how the application handles credentials? (Choose TWO.)",
    vi: "Solutions architect rà soát một ứng dụng về bảo mật credential. Thay đổi nào cải thiện cách ứng dụng xử lý credential? (Chọn 2.)",
    opts: [
      ["Commit the database password to the private source code repository", "Commit mật khẩu database vào repository mã nguồn private"],
      ["Bake AWS access keys into the application's container image", "Đóng access key AWS vào container image của ứng dụng"],
      ["Use an ECS task role instead of access keys for calls to AWS services", "Dùng ECS task role thay cho access key khi gọi dịch vụ AWS"],
      ["Email API keys to new developers during onboarding", "Gửi API key qua email cho developer mới lúc onboarding"],
      ["Retrieve third-party API keys from AWS Secrets Manager at runtime", "Lấy API key của bên thứ ba từ AWS Secrets Manager lúc chạy"],
    ],
    ans: [2, 4],
    exp: "Nguyên tắc: dùng IAM role cho lời gọi AWS, lấy secret khác từ kho secret lúc chạy; không ghi cứng trong code, image hay kênh không an toàn.",
    why: [
      "Sai: repository private vẫn là ghi cứng credential, ai có quyền đọc code đều thấy.",
      "Sai: ai kéo được image đều lấy được access key, và đó là credential dài hạn.",
      "Đúng: task role cấp credential tạm thời tự xoay vòng cho container.",
      "Sai: email là kênh không an toàn và không kiểm soát được việc lan truyền.",
      "Đúng: secret nằm trong kho được mã hóa, phân quyền bằng IAM và có log truy cập.",
    ],
  },
  {
    id: "d1-85", d: 1, lvl: 1, // 1.2 1-8
    en: "A company wants to be alerted when EC2 instances communicate with known command-and-control servers or when IAM credentials are used from unusual locations. The company does not want to deploy agents or manage log pipelines. Which service should a solutions architect enable?",
    vi: "Một công ty muốn được cảnh báo khi EC2 instance liên lạc với máy chủ command-and-control đã biết hoặc khi credential IAM bị dùng từ nơi bất thường. Công ty không muốn cài agent hay quản lý đường ống log. Solutions architect nên bật dịch vụ nào?",
    opts: [
      ["Amazon Inspector", "Amazon Inspector"],
      ["Amazon GuardDuty", "Amazon GuardDuty"],
      ["Amazon Macie", "Amazon Macie"],
      ["AWS Config", "AWS Config"],
    ],
    ans: [1],
    exp: "Phát hiện hành vi độc hại, credential bị lạm dụng → GuardDuty: phân tích CloudTrail management events, VPC flow logs, DNS logs, không cần agent.",
    why: [
      "Sai: Inspector tìm lỗ hổng phần mềm, không phát hiện hành vi đang diễn ra.",
      "Đúng: GuardDuty là dịch vụ threat detection, tự phân tích các nguồn log nền.",
      "Sai: Macie tìm dữ liệu nhạy cảm trong S3.",
      "Sai: Config theo dõi cấu hình tài nguyên, không phân tích hành vi mạng hay credential.",
    ],
  },
  {
    id: "d1-86", d: 1, lvl: 1, // 1.2 1-8
    en: "A company must continuously scan its EC2 instances and the container images in Amazon ECR for known software vulnerabilities (CVEs). Which service meets this requirement?",
    vi: "Một công ty phải liên tục quét EC2 instance và container image trong Amazon ECR để tìm lỗ hổng phần mềm đã biết (CVE). Dịch vụ nào đáp ứng?",
    opts: [
      ["Amazon GuardDuty", "Amazon GuardDuty"],
      ["AWS Shield", "AWS Shield"],
      ["Amazon Inspector", "Amazon Inspector"],
      ["Amazon Detective", "Amazon Detective"],
    ],
    ans: [2],
    exp: "“Vulnerabilities”, “CVE”, EC2 và ECR → Amazon Inspector: dịch vụ quản lý lỗ hổng quét EC2, image trong ECR và Lambda function.",
    why: [
      "Sai: GuardDuty phát hiện mối đe dọa đang diễn ra, không quét CVE.",
      "Sai: AWS Shield chống tấn công DDoS, không làm việc mà đề yêu cầu.",
      "Đúng: Inspector tự phát hiện workload và quét liên tục lỗ hổng phần mềm.",
      "Sai: Detective giúp điều tra nguyên nhân gốc của finding, không quét lỗ hổng.",
    ],
  },
  {
    id: "d1-87", d: 1, lvl: 1, // 1.2 1-8
    en: "After Amazon GuardDuty reports a finding about a compromised IAM role, the security team needs to visualize which resources the role accessed and which API calls it made over the past weeks to determine the root cause. Which service is designed for this?",
    vi: "Sau khi GuardDuty báo finding về một IAM role bị xâm nhập, đội bảo mật cần xem trực quan role đó đã truy cập tài nguyên nào và gọi API nào trong các tuần qua để xác định nguyên nhân gốc. Dịch vụ nào được thiết kế cho việc này?",
    opts: [
      ["Amazon Macie", "Amazon Macie"],
      ["AWS Artifact", "AWS Artifact"],
      ["AWS Trusted Advisor", "AWS Trusted Advisor"],
      ["Amazon Detective", "Amazon Detective"],
    ],
    ans: [3],
    exp: "“Investigate”, “root cause” của finding → Amazon Detective.",
    why: [
      "Sai: Macie phân loại dữ liệu nhạy cảm trong S3, không điều tra hoạt động của role.",
      "Sai: Artifact cung cấp báo cáo tuân thủ của AWS.",
      "Sai: Trusted Advisor đưa khuyến nghị best practice, không dựng lại diễn biến sự cố.",
      "Đúng: Detective giúp phân tích, điều tra và xác định nguyên nhân gốc của finding.",
    ],
  },
  {
    id: "d1-88", d: 1, lvl: 2, // 1.2 1-8
    en: "A company wants compromised EC2 instances to be isolated automatically within minutes after Amazon GuardDuty generates a high-severity finding. Which solution meets this requirement?",
    vi: "Một công ty muốn EC2 instance bị xâm nhập được cô lập tự động trong vài phút sau khi GuardDuty sinh finding mức nghiêm trọng cao. Giải pháp nào đáp ứng?",
    opts: [
      ["Create an Amazon EventBridge rule that matches the findings and invokes a Lambda function that replaces the instance's security groups", "Tạo EventBridge rule khớp finding và gọi Lambda function thay security group của instance"],
      ["Review the GuardDuty console every morning", "Xem console GuardDuty mỗi sáng"],
      ["Enable Amazon Macie automated discovery", "Bật automated discovery của Amazon Macie"],
      ["Export the findings to Amazon S3 for monthly analysis", "Xuất finding ra S3 để phân tích hằng tháng"],
    ],
    ans: [0],
    exp: "Tự động phản ứng với finding: GuardDuty → EventBridge → Lambda (đổi sang security group cô lập, tạo snapshot…).",
    why: [
      "Đúng: EventBridge nhận finding gần như ngay và Lambda thực hiện cô lập tự động.",
      "Sai: kiểm tra thủ công mỗi sáng không đạt “trong vài phút” và không tự động.",
      "Sai: Macie tìm dữ liệu nhạy cảm, không cô lập instance.",
      "Sai: phân tích hằng tháng quá chậm và không có hành động cô lập.",
    ],
  },
  {
    id: "d1-89", d: 1, lvl: 1, // 1.3 1-8
    en: "A company stores millions of customer documents in Amazon S3. The compliance team must identify which buckets contain personally identifiable information (PII) so that stricter controls can be applied. Which solution requires the LEAST effort?",
    vi: "Một công ty lưu hàng triệu tài liệu khách hàng trong Amazon S3. Đội compliance cần xác định bucket nào chứa thông tin định danh cá nhân (PII) để áp kiểm soát chặt hơn. Giải pháp nào ít công sức nhất?",
    opts: [
      ["Write an AWS Lambda function that scans each object with regular expressions", "Viết Lambda function quét từng object bằng biểu thức chính quy"],
      ["Enable Amazon Macie sensitive data discovery for the buckets", "Bật sensitive data discovery của Amazon Macie cho các bucket"],
      ["Enable Amazon GuardDuty S3 protection", "Bật S3 protection của Amazon GuardDuty"],
      ["Enable S3 server access logging", "Bật S3 server access logging"],
    ],
    ans: [1],
    exp: "Tìm PII trong S3 (data classification) → Amazon Macie, dùng machine learning và pattern matching.",
    why: [
      "Sai: tự viết và bảo trì bộ quét cho hàng triệu object tốn nhiều công.",
      "Đúng: Macie là dịch vụ managed chuyên phát hiện dữ liệu nhạy cảm trong S3.",
      "Sai: GuardDuty S3 protection phát hiện hành vi truy cập đáng ngờ, không phân loại nội dung.",
      "Sai: access log cho biết ai truy cập, không cho biết nội dung có PII hay không.",
    ],
  },
  {
    id: "d1-90", d: 1, lvl: 2, // 1.3 1-8
    en: "A company's policy requires all Amazon EBS volumes to be encrypted. The company wants noncompliant volumes to be detected continuously across accounts and reported in a central view. Which solution meets these requirements?",
    vi: "Chính sách công ty yêu cầu mọi EBS volume phải được mã hóa. Công ty muốn volume không tuân thủ được phát hiện liên tục trên các account và báo cáo ở một nơi tập trung. Giải pháp nào đáp ứng?",
    opts: [
      ["Search AWS CloudTrail logs for CreateVolume events in every account and Region once a month", "Tìm sự kiện CreateVolume trong log CloudTrail ở mọi account và Region mỗi tháng một lần"],
      ["Enable Amazon Macie in every account", "Bật Amazon Macie ở mọi account"],
      ["Deploy an AWS Config managed rule for encrypted volumes and use an aggregator", "Triển khai AWS Config managed rule về volume mã hóa và dùng aggregator"],
      ["Enable VPC Flow Logs in every VPC", "Bật VPC Flow Logs ở mọi VPC"],
    ],
    ans: [2],
    exp: "Đánh giá cấu hình tài nguyên theo quy định, liên tục → AWS Config rule; gom nhiều account, Region → aggregator.",
    why: [
      "Sai: thủ công, không liên tục và không cho biết trạng thái hiện tại của volume.",
      "Sai: Macie phân tích dữ liệu trong S3, không kiểm tra cấu hình EBS.",
      "Đúng: Config rule đánh giá liên tục và aggregator cho góc nhìn tập trung.",
      "Sai: Flow Logs ghi lưu lượng mạng, không liên quan mã hóa volume.",
    ],
  },
  {
    id: "d1-91", d: 1, lvl: 1, // 1.3 1-8
    en: "An external auditor asks a company for evidence that the AWS data centers hosting its workload comply with SOC 2 and ISO 27001. Where should the company get this evidence?",
    vi: "Kiểm toán viên bên ngoài yêu cầu một công ty cung cấp bằng chứng rằng data center AWS chứa workload của họ tuân thủ SOC 2 và ISO 27001. Công ty lấy bằng chứng này ở đâu?",
    opts: [
      ["Amazon Inspector assessment reports", "Báo cáo đánh giá của Amazon Inspector"],
      ["AWS Config conformance pack results", "Kết quả conformance pack của AWS Config"],
      ["AWS CloudTrail event history", "Event history của AWS CloudTrail"],
      ["AWS Artifact", "AWS Artifact"],
    ],
    ans: [3],
    exp: "Báo cáo tuân thủ của chính AWS (SOC, ISO, PCI) → AWS Artifact, tải theo yêu cầu.",
    why: [
      "Sai: Inspector báo lỗ hổng trên workload của khách hàng, không chứng minh data center của AWS.",
      "Sai: conformance pack đánh giá tài nguyên của khách hàng, là phần “trong cloud”.",
      "Sai: Event history ghi lời gọi API trong account, không phải chứng nhận.",
      "Đúng: Artifact cung cấp báo cáo SOC và chứng nhận ISO của AWS.",
    ],
  },
  {
    id: "d1-92", d: 1, lvl: 2, // 1.3 1-8
    en: "A company's security policy states that S3 buckets must never allow public read access. If someone changes a bucket to public, the change must be reverted automatically. Which solution meets these requirements?",
    vi: "Chính sách bảo mật của công ty quy định S3 bucket không bao giờ được cho đọc public. Nếu ai đó đổi bucket thành public, thay đổi phải được tự động hoàn lại. Giải pháp nào đáp ứng?",
    opts: [
      ["Use an AWS Config rule with an automatic remediation action that runs an AWS Systems Manager Automation document", "Dùng AWS Config rule với remediation tự động chạy AWS Systems Manager Automation document"],
      ["Enable AWS CloudTrail log file integrity validation", "Bật log file integrity validation của CloudTrail"],
      ["Enable Amazon Detective for the account", "Bật Amazon Detective cho account"],
      ["Download the latest AWS Artifact reports", "Tải báo cáo AWS Artifact mới nhất"],
    ],
    ans: [0],
    exp: "Phát hiện cấu hình sai và tự sửa → AWS Config rule + automatic remediation (Systems Manager Automation).",
    why: [
      "Đúng: rule phát hiện bucket public và remediation tự đưa bucket về trạng thái tuân thủ.",
      "Sai: integrity validation bảo vệ tính toàn vẹn của log, không sửa cấu hình bucket.",
      "Sai: Detective phục vụ điều tra, không khắc phục cấu hình.",
      "Sai: Artifact là tài liệu tuân thủ của AWS, không tác động tài nguyên.",
    ],
  },
  {
    id: "d1-93", d: 1, lvl: 2, // 1.3 1-9
    en: "A company stores financial records in Amazon S3. Auditors require a record of every use of the encryption key, and the security team must be able to control the key's rotation and disable the key if needed. Which encryption option meets these requirements?",
    vi: "Một công ty lưu hồ sơ tài chính trong Amazon S3. Kiểm toán viên yêu cầu ghi lại mọi lần dùng khóa mã hóa, và đội bảo mật phải kiểm soát được rotation của khóa và vô hiệu hóa khóa khi cần. Lựa chọn mã hóa nào đáp ứng?",
    opts: [
      ["Server-side encryption with Amazon S3 managed keys (SSE-S3)", "Mã hóa phía server bằng khóa do S3 quản lý (SSE-S3)"],
      ["Server-side encryption with a customer managed AWS KMS key (SSE-KMS)", "Mã hóa phía server bằng customer managed KMS key (SSE-KMS)"],
      ["Server-side encryption with the AWS managed key aws/s3", "Mã hóa phía server bằng AWS managed key aws/s3"],
      ["No additional configuration, because Amazon S3 already encrypts objects in transit", "Không cần cấu hình thêm, vì Amazon S3 vốn đã mã hóa object khi truyền"],
    ],
    ans: [1],
    exp: "“Audit key usage” + “control rotation” + “disable key” → SSE-KMS với customer managed key: mọi lần dùng có trong CloudTrail và bạn toàn quyền với khóa.",
    why: [
      "Sai: SSE-S3 không cho bạn thấy hay kiểm soát khóa, không có log dùng khóa riêng.",
      "Đúng: customer managed key cho kiểm toán qua CloudTrail, tự đặt rotation và disable được.",
      "Sai: AWS managed key có log nhưng bạn không đổi được rotation, không disable được.",
      "Sai: mã hóa khi truyền không đáp ứng yêu cầu về khóa mã hóa at rest.",
    ],
  },
  {
    id: "d1-94", d: 1, lvl: 1, // 1.3 1-9
    en: "A company has an unencrypted Amazon RDS for MySQL DB instance in production. A new policy requires encryption at rest. Which approach should a solutions architect use to encrypt the database?",
    vi: "Một công ty có DB instance Amazon RDS for MySQL production chưa mã hóa. Chính sách mới yêu cầu mã hóa at rest. Solutions architect nên dùng cách nào để mã hóa database?",
    opts: [
      ["Modify the DB instance and select the encryption option", "Modify DB instance và chọn tùy chọn mã hóa"],
      ["Create an encrypted read replica of the DB instance in another AWS Region and promote it", "Tạo read replica mã hóa của DB instance ở Region khác rồi promote"],
      ["Create a snapshot, copy the snapshot with encryption enabled, and restore a new DB instance from the encrypted copy", "Tạo snapshot, copy snapshot có bật mã hóa, rồi restore DB instance mới từ bản copy mã hóa"],
      ["Enable encryption by default for Amazon EBS in the Region", "Bật encryption by default của EBS trong Region"],
    ],
    ans: [2],
    exp: "Không bật mã hóa tại chỗ được cho DB instance đang có; phải tạo instance mới có mã hóa. Cách kinh điển trong đề: snapshot → copy có mã hóa → restore. RDS User Guide hiện còn nêu hai cách ít downtime hơn: blue/green deployment, hoặc read replica mã hóa trong cùng Region rồi promote.",
    why: [
      "Sai: không thể bật mã hóa cho DB instance sau khi đã tạo.",
      "Sai: read replica mã hóa của một DB instance chưa mã hóa phải nằm cùng Region với nguồn, không tạo được ở Region khác.",
      "Đúng: đây là quy trình chuẩn để có bản mã hóa của một instance chưa mã hóa.",
      "Sai: thiết lập của EBS không áp cho storage của RDS instance đang chạy.",
    ],
  },
  {
    id: "d1-95", d: 1, lvl: 1, // 1.3 1-9
    en: "A regulation requires a company to store its encryption keys in dedicated, single-tenant hardware security modules that the company controls. Which service meets this requirement?",
    vi: "Một quy định yêu cầu công ty lưu khóa mã hóa trong hardware security module dành riêng (single-tenant) do công ty kiểm soát. Dịch vụ nào đáp ứng?",
    opts: [
      ["AWS KMS with AWS managed keys", "AWS KMS với AWS managed key"],
      ["AWS Secrets Manager", "AWS Secrets Manager"],
      ["AWS Certificate Manager", "AWS Certificate Manager"],
      ["AWS CloudHSM", "AWS CloudHSM"],
    ],
    ans: [3],
    exp: "“Dedicated / single-tenant HSM” → AWS CloudHSM. KMS dùng HSM dùng chung nhiều khách hàng.",
    why: [
      "Sai: KMS chạy trên HSM dùng chung và AWS managed key không do bạn kiểm soát.",
      "Sai: Secrets Manager lưu secret, không phải HSM.",
      "Sai: ACM quản lý chứng chỉ TLS, không phải HSM dành riêng.",
      "Đúng: CloudHSM cung cấp HSM single-tenant mà bạn toàn quyền với khóa.",
    ],
  },
  {
    id: "d1-96", d: 1, lvl: 2, // 1.3 1-9
    en: "A company wants to share an encrypted Amazon EBS snapshot with another AWS account. The snapshot is encrypted with the default AWS managed key for EBS. What must the company do?",
    vi: "Một công ty muốn chia sẻ một EBS snapshot mã hóa cho AWS account khác. Snapshot được mã hóa bằng AWS managed key mặc định của EBS. Công ty phải làm gì?",
    opts: [
      ["Copy the snapshot with a customer managed key, share that key with the other account, and share the copied snapshot", "Copy snapshot bằng customer managed key, chia sẻ khóa đó cho account kia rồi chia sẻ snapshot đã copy"],
      ["Make the snapshot public so that the other account can copy it", "Để snapshot public cho account kia copy"],
      ["Share the snapshot directly, because AWS managed keys are available in every account", "Chia sẻ thẳng snapshot, vì AWS managed key có ở mọi account"],
      ["Export the AWS managed key and send it to the other account", "Export AWS managed key và gửi cho account kia"],
    ],
    ans: [0],
    exp: "Snapshot mã hóa bằng AWS managed key không chia sẻ trực tiếp được. Phải mã hóa lại bằng customer managed key và chia sẻ cả khóa (qua key policy).",
    why: [
      "Đúng: customer managed key chia sẻ được qua key policy nên account kia giải mã được snapshot.",
      "Sai: chỉ snapshot chưa mã hóa mới để public được.",
      "Sai: AWS managed key của mỗi account là riêng và không sửa được key policy để chia sẻ.",
      "Sai: KMS key không bao giờ rời KMS ở dạng chưa mã hóa, không export được.",
    ],
  },
  {
    id: "d1-97", d: 1, lvl: 2, // 1.3 1-9
    en: "A company needs HTTPS for a website that uses an Application Load Balancer in the ap-southeast-1 Region. The company wants certificates to be renewed automatically. Which solution meets these requirements with the LEAST operational overhead?",
    vi: "Một công ty cần HTTPS cho website dùng Application Load Balancer ở Region ap-southeast-1. Công ty muốn chứng chỉ được tự động gia hạn. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Buy a certificate from a third-party CA and import it into ACM", "Mua chứng chỉ từ CA bên thứ ba và import vào ACM"],
      ["Request a public certificate from AWS Certificate Manager in ap-southeast-1 with DNS validation and attach it to the load balancer", "Yêu cầu chứng chỉ public từ ACM ở ap-southeast-1 với DNS validation và gắn vào load balancer"],
      ["Generate a self-signed certificate on each EC2 instance", "Tự tạo chứng chỉ self-signed trên từng EC2 instance"],
      ["Request a public certificate from ACM in us-east-1 and attach it to the load balancer", "Yêu cầu chứng chỉ public từ ACM ở us-east-1 và gắn vào load balancer"],
    ],
    ans: [1],
    exp: "ACM cấp chứng chỉ và tự gia hạn (managed renewal). Chứng chỉ ACM là regional: ALB dùng chứng chỉ ở cùng Region với nó.",
    why: [
      "Sai: ACM không tự gia hạn chứng chỉ import, phải tự theo dõi và import lại.",
      "Đúng: chứng chỉ do ACM cấp, cùng Region với ALB, tự gia hạn.",
      "Sai: trình duyệt không tin chứng chỉ self-signed và phải tự quản lý từng máy.",
      "Sai: us-east-1 chỉ là yêu cầu của CloudFront; ALB ở ap-southeast-1 không dùng được chứng chỉ Region khác.",
    ],
  },
  {
    id: "d1-98", d: 1, lvl: 1, // 1.3 1-9
    en: "A company wants to use a custom domain with HTTPS on an Amazon CloudFront distribution. The origin is in the eu-west-1 Region. In which Region must the company request the AWS Certificate Manager certificate for the distribution?",
    vi: "Một công ty muốn dùng tên miền riêng với HTTPS trên một CloudFront distribution. Origin nằm ở Region eu-west-1. Công ty phải yêu cầu chứng chỉ ACM cho distribution ở Region nào?",
    opts: [
      ["eu-west-1, because the origin is there", "eu-west-1, vì origin ở đó"],
      ["Any Region, because ACM certificates are global", "Region nào cũng được, vì chứng chỉ ACM là global"],
      ["US East (N. Virginia)", "US East (N. Virginia)"],
      ["The Region closest to most viewers", "Region gần phần lớn người xem nhất"],
    ],
    ans: [2],
    exp: "Để dùng chứng chỉ ACM với CloudFront, phải yêu cầu hoặc import chứng chỉ ở US East (N. Virginia).",
    why: [
      "Sai: vị trí origin không quyết định Region của chứng chỉ dùng cho CloudFront.",
      "Sai: chứng chỉ ACM là tài nguyên regional.",
      "Đúng: CloudFront chỉ dùng chứng chỉ ACM ở US East (N. Virginia).",
      "Sai: vị trí người xem không liên quan tới nơi lưu chứng chỉ.",
    ],
  },
  {
    id: "d1-99", d: 1, lvl: 2, // 1.3 1-9
    en: "A company encrypts data with a customer managed AWS KMS key in account A. An application role in account B must decrypt the data. Which configuration is required?",
    vi: "Một công ty mã hóa dữ liệu bằng customer managed KMS key ở account A. Một role của ứng dụng ở account B cần giải mã dữ liệu. Cần cấu hình gì?",
    opts: [
      ["Only an IAM policy in account B that allows kms:Decrypt", "Chỉ cần IAM policy ở account B cho phép kms:Decrypt"],
      ["Only a key policy statement in account A that allows the role", "Chỉ cần câu key policy ở account A cho phép role"],
      ["A VPC peering connection between the accounts", "Kết nối VPC peering giữa hai account"],
      ["A key policy statement in account A that allows account B, and an IAM policy in account B that allows the role to use the key", "Câu key policy ở account A cho phép account B, và IAM policy ở account B cho role dùng khóa"],
    ],
    ans: [3],
    exp: "KMS cross-account cần quyền ở cả hai phía: key policy của khóa và IAM policy ở account bên ngoài.",
    why: [
      "Sai: IAM policy ở B không có tác dụng nếu key policy ở A không cho phép.",
      "Sai: principal ở account khác vẫn cần IAM policy của chính account mình cho phép.",
      "Sai: KMS là lời gọi API, kết nối mạng giữa VPC không cấp quyền.",
      "Đúng: cả key policy lẫn IAM policy ở account bên ngoài đều phải cho phép.",
    ],
  },
  {
    id: "d1-100", d: 1, lvl: 2, // 1.3 1-9
    en: "A company uses SSE-KMS for an S3 bucket that receives millions of small objects each day. AWS KMS request costs have become significant. Which change reduces the KMS costs while keeping SSE-KMS encryption?",
    vi: "Một công ty dùng SSE-KMS cho một S3 bucket nhận hàng triệu object nhỏ mỗi ngày. Chi phí request tới AWS KMS trở nên đáng kể. Thay đổi nào giảm chi phí KMS mà vẫn giữ mã hóa SSE-KMS?",
    opts: [
      ["Enable S3 Bucket Keys on the bucket", "Bật S3 Bucket Key cho bucket"],
      ["Enable S3 Versioning on the bucket", "Bật S3 Versioning cho bucket"],
      ["Switch to dual-layer server-side encryption (DSSE-KMS)", "Chuyển sang mã hóa hai lớp DSSE-KMS"],
      ["Enable automatic rotation of the KMS key", "Bật automatic rotation cho KMS key"],
    ],
    ans: [0],
    exp: "S3 Bucket Key giảm số lần S3 gọi KMS, có thể giảm chi phí request KMS của SSE-KMS tới 99%.",
    why: [
      "Đúng: Bucket Key dùng một khóa mức bucket để sinh data key, giảm mạnh request tới KMS.",
      "Sai: Versioning tăng lưu trữ, không giảm request KMS.",
      "Sai: DSSE-KMS thêm một lớp mã hóa và không hỗ trợ Bucket Key, không giảm chi phí.",
      "Sai: rotation thay key material, không thay đổi số request.",
    ],
  },
  {
    id: "d1-101", d: 1, lvl: 1, // 1.3 1-9
    en: "A company enables automatic key rotation on a customer managed symmetric KMS key that encrypts data in several services. What is the effect on existing encrypted data and on applications that use the key?",
    vi: "Một công ty bật automatic key rotation cho một customer managed KMS key đối xứng đang mã hóa dữ liệu ở nhiều dịch vụ. Việc này ảnh hưởng thế nào tới dữ liệu đã mã hóa và ứng dụng đang dùng khóa?",
    opts: [
      ["All existing data must be re-encrypted manually after each rotation", "Mọi dữ liệu có sẵn phải được mã hóa lại thủ công sau mỗi lần rotation"],
      ["The key ID and ARN stay the same, and AWS KMS keeps older key material so existing data can still be decrypted", "Key ID và ARN giữ nguyên, KMS giữ key material cũ nên dữ liệu có sẵn vẫn giải mã được"],
      ["Applications must be updated with a new key ARN after each rotation", "Ứng dụng phải cập nhật ARN khóa mới sau mỗi lần rotation"],
      ["Data encrypted before the rotation can no longer be decrypted", "Dữ liệu mã hóa trước lần rotation không còn giải mã được"],
    ],
    ans: [1],
    exp: "Rotation chỉ đổi key material; KMS key vẫn là cùng một tài nguyên và KMS giữ mọi key material cũ để giải mã dữ liệu cũ. Ứng dụng không phải thay đổi.",
    why: [
      "Sai: KMS tự chọn đúng phiên bản key material khi giải mã, không cần mã hóa lại.",
      "Đúng: cùng một khóa logic, key material cũ được giữ lại.",
      "Sai: ARN không đổi nên ứng dụng không cần cập nhật.",
      "Sai: KMS giữ key material cũ chính là để dữ liệu cũ vẫn giải mã được.",
    ],
  },
  {
    id: "d1-102", d: 1, lvl: 1, // 1.3 1-9
    en: "A company must make sure that all requests to an S3 bucket use HTTPS. Which solution enforces this requirement?",
    vi: "Một công ty phải bảo đảm mọi request tới một S3 bucket đều dùng HTTPS. Giải pháp nào ép được yêu cầu này?",
    opts: [
      ["Enable default encryption with SSE-S3 on the bucket and require it in the bucket policy", "Bật default encryption SSE-S3 cho bucket và bắt buộc nó trong bucket policy"],
      ["Enable S3 Block Public Access", "Bật S3 Block Public Access"],
      ["Add a bucket policy that denies requests when aws:SecureTransport is false", "Thêm bucket policy Deny request khi aws:SecureTransport là false"],
      ["Enable S3 Object Lock in compliance mode", "Bật S3 Object Lock ở compliance mode"],
    ],
    ans: [2],
    exp: "Ép mã hóa in transit cho S3 → bucket policy Deny với điều kiện aws:SecureTransport = false.",
    why: [
      "Sai: SSE-S3 là mã hóa at rest, không ép giao thức truyền.",
      "Sai: Block Public Access chặn truy cập public, vẫn cho HTTP từ principal hợp lệ.",
      "Đúng: request không dùng TLS bị từ chối rõ ràng.",
      "Sai: Object Lock chống xóa và ghi đè, không liên quan giao thức.",
    ],
  },
  {
    id: "d1-103", d: 1, lvl: 1, // 1.3 1-9
    en: "An administrator schedules the deletion of a customer managed KMS key. Two days later, the team discovers that an archive is still encrypted with that key. What should the team do?",
    vi: "Một quản trị viên đặt lịch xóa một customer managed KMS key. Hai ngày sau, đội phát hiện một kho lưu trữ vẫn đang mã hóa bằng khóa đó. Đội nên làm gì?",
    opts: [
      ["Nothing can be done, because scheduled deletion is immediate", "Không làm gì được, vì lệnh xóa có hiệu lực ngay"],
      ["Open an AWS Support case to restore the key after the deletion has completed", "Mở case AWS Support để khôi phục khóa sau khi việc xóa hoàn tất"],
      ["Create a new key with the same alias to decrypt the archive", "Tạo khóa mới cùng alias để giải mã kho lưu trữ"],
      ["Cancel the key deletion, because the key is still in its waiting period", "Hủy lệnh xóa khóa, vì khóa vẫn trong thời gian chờ"],
    ],
    ans: [3],
    exp: "Xóa KMS key phải qua thời gian chờ 7 đến 30 ngày; trong thời gian đó hủy được. Sau khi xóa thật thì dữ liệu mã hóa bằng khóa mất vĩnh viễn.",
    why: [
      "Sai: KMS bắt buộc thời gian chờ tối thiểu 7 ngày trước khi xóa.",
      "Sai: khóa đã xóa không khôi phục được, kể cả qua Support.",
      "Sai: khóa mới có key material khác, không giải mã được dữ liệu cũ dù trùng alias.",
      "Đúng: mới hai ngày nên khóa còn ở trạng thái chờ xóa và hủy được.",
    ],
  },
  {
    id: "d1-104", d: 1, lvl: 1, // 1.3 1-9
    en: "A company wants all new Amazon EBS volumes in its account to be encrypted without relying on users to select the encryption option. The company operates in three Regions. What should a solutions architect do?",
    vi: "Một công ty muốn mọi EBS volume mới trong account đều được mã hóa mà không phụ thuộc việc người dùng chọn tùy chọn mã hóa. Công ty hoạt động ở ba Region. Solutions architect nên làm gì?",
    opts: [
      ["Enable EBS encryption by default in each of the three Regions", "Bật EBS encryption by default ở từng Region trong ba Region"],
      ["Enable EBS encryption by default once, because the setting is global", "Bật EBS encryption by default một lần, vì thiết lập là global"],
      ["Create a customer managed KMS key, which automatically encrypts all volumes", "Tạo một customer managed KMS key, khóa này sẽ tự mã hóa mọi volume"],
      ["Enable AWS CloudTrail to encrypt volumes when they are created", "Bật CloudTrail để mã hóa volume khi được tạo"],
    ],
    ans: [0],
    exp: "EBS encryption by default là thiết lập theo từng Region: phải bật ở mọi Region đang dùng. Nó áp cho volume mới, không đổi volume có sẵn.",
    why: [
      "Đúng: thiết lập là riêng từng Region nên cần bật ở cả ba.",
      "Sai: thiết lập không phải global; Region chưa bật vẫn tạo được volume không mã hóa.",
      "Sai: tạo khóa không tự mã hóa gì nếu không bật mã hóa mặc định hoặc chọn khi tạo volume.",
      "Sai: CloudTrail ghi log API, không mã hóa volume.",
    ],
  },
  {
    id: "d1-105", d: 1, lvl: 2, // 1.3 1-9
    en: "A healthcare company requires end-to-end encryption between clients and its application servers. TLS must not be terminated on any intermediate device, including the load balancer. Which design meets this requirement?",
    vi: "Một công ty y tế yêu cầu mã hóa đầu-cuối giữa client và application server. TLS không được kết thúc ở bất kỳ thiết bị trung gian nào, kể cả load balancer. Thiết kế nào đáp ứng?",
    opts: [
      ["An Application Load Balancer with an HTTPS listener and HTTP targets", "Application Load Balancer với HTTPS listener và target HTTP"],
      ["A Network Load Balancer with a TCP listener on port 443 that forwards to targets that hold the certificate", "Network Load Balancer với TCP listener cổng 443, chuyển tiếp tới target giữ chứng chỉ"],
      ["An Application Load Balancer with an HTTPS listener and HTTPS targets", "Application Load Balancer với HTTPS listener và target HTTPS"],
      ["An Amazon CloudFront distribution with an HTTP origin", "CloudFront distribution với origin HTTP"],
    ],
    ans: [1],
    exp: "Không cho giải mã giữa đường → NLB với TCP listener (passthrough): TLS kết thúc trên chính server đích.",
    why: [
      "Sai: ALB giải mã TLS và gửi HTTP không mã hóa tới target.",
      "Đúng: NLB chuyển tiếp TCP nguyên vẹn, chỉ server đích giải mã.",
      "Sai: có mã hóa lại tới target nhưng ALB vẫn giải mã ở giữa, trái yêu cầu.",
      "Sai: CloudFront giải mã tại edge và đoạn tới origin không mã hóa.",
    ],
  },
  {
    id: "d1-106", d: 1, lvl: 1, // 1.3 1-9
    en: "A company imports a TLS certificate from a third-party certificate authority into AWS Certificate Manager and uses it on an Application Load Balancer. Which statements are correct? (Choose TWO.)",
    vi: "Một công ty import chứng chỉ TLS từ certificate authority bên thứ ba vào ACM và dùng trên Application Load Balancer. Phát biểu nào đúng? (Chọn 2.)",
    opts: [
      ["ACM does not provide managed renewal for the imported certificate", "ACM không cung cấp managed renewal cho chứng chỉ import"],
      ["ACM renews the imported certificate automatically before it expires", "ACM tự gia hạn chứng chỉ import trước khi hết hạn"],
      ["The company must obtain a new certificate and import it again before the old one expires", "Công ty phải lấy chứng chỉ mới và import lại trước khi chứng chỉ cũ hết hạn"],
      ["Imported certificates can be used only with Amazon CloudFront", "Chứng chỉ import chỉ dùng được với CloudFront"],
      ["Imported certificates are automatically replicated to all Regions", "Chứng chỉ import tự được nhân bản sang mọi Region"],
    ],
    ans: [0, 2],
    exp: "Managed renewal chỉ áp cho chứng chỉ do ACM cấp. Chứng chỉ import phải tự theo dõi ngày hết hạn và import lại.",
    why: [
      "Đúng: ACM không tự gia hạn chứng chỉ import.",
      "Sai: tự gia hạn chỉ có với chứng chỉ do ACM cấp.",
      "Đúng: việc gia hạn chứng chỉ import là trách nhiệm của khách hàng.",
      "Sai: chứng chỉ import dùng được với các dịch vụ tích hợp ACM như ELB, CloudFront, API Gateway.",
      "Sai: chứng chỉ ACM là regional, phải import ở từng Region cần dùng.",
    ],
  },
  {
    id: "d1-107", d: 1, lvl: 2, // 1.3 1-10
    en: "A financial company must retain transaction records in Amazon S3 for 7 years. Regulations state that no one, including administrators and the root user, may delete or overwrite the records during that period. Which solution meets these requirements?",
    vi: "Một công ty tài chính phải lưu hồ sơ giao dịch trong Amazon S3 suốt 7 năm. Quy định nêu rõ không ai, kể cả quản trị viên và root user, được xóa hay ghi đè hồ sơ trong thời gian đó. Giải pháp nào đáp ứng?",
    opts: [
      ["Enable S3 Versioning and MFA delete", "Bật S3 Versioning và MFA delete"],
      ["Use S3 Object Lock in governance mode with a 7-year default retention period", "Dùng S3 Object Lock ở governance mode với retention mặc định 7 năm"],
      ["Use S3 Object Lock in compliance mode with a 7-year retention period", "Dùng S3 Object Lock ở compliance mode với retention 7 năm"],
      ["Add a bucket policy that denies s3:DeleteObject", "Thêm bucket policy Deny s3:DeleteObject"],
    ],
    ans: [2],
    exp: "“Không ai kể cả root” + thời hạn cố định → Object Lock compliance mode (WORM).",
    why: [
      "Sai: người có MFA và đủ quyền vẫn xóa vĩnh viễn được phiên bản.",
      "Sai: governance mode cho người có quyền s3:BypassGovernanceRetention vượt qua.",
      "Đúng: ở compliance mode không user nào, kể cả root, xóa hay ghi đè được trong thời gian retention.",
      "Sai: người có quyền sửa bucket policy có thể gỡ câu Deny đó.",
    ],
  },
  {
    id: "d1-108", d: 1, lvl: 1, // 1.3 1-10
    en: "A company needs to let an external partner download one private report from an S3 bucket for the next 24 hours. The partner has no AWS account. Which solution meets this requirement with the LEAST effort?",
    vi: "Một công ty cần cho đối tác bên ngoài tải một báo cáo private từ S3 bucket trong 24 giờ tới. Đối tác không có AWS account. Giải pháp nào ít công sức nhất?",
    opts: [
      ["Create an IAM user for the partner and send the access keys", "Tạo IAM user cho đối tác và gửi access key"],
      ["Make the object public for 24 hours and then make it private again", "Để object public trong 24 giờ rồi chuyển lại private"],
      ["Create a cross-account role for the partner", "Tạo role cross-account cho đối tác"],
      ["Generate a presigned URL for the object with a 24-hour expiration by using the AWS CLI or an SDK", "Sinh presigned URL cho object với hạn 24 giờ bằng AWS CLI hoặc SDK"],
    ],
    ans: [3],
    exp: "Quyền tạm thời cho một object, người nhận không có danh tính AWS → presigned URL (CLI/SDK cho hạn tới 7 ngày).",
    why: [
      "Sai: tạo và thu hồi IAM user cho một lần tải là thừa và sinh credential dài hạn.",
      "Sai: trong 24 giờ đó ai có link cũng tải được và dễ quên chuyển lại.",
      "Sai: đối tác không có AWS account nên không assume role được.",
      "Đúng: presigned URL cấp quyền có thời hạn cho đúng một object, không cần sửa bucket policy.",
    ],
  },
  {
    id: "d1-109", d: 1, lvl: 2, // 1.3 1-10
    en: "A company runs Amazon EBS, Amazon RDS, Amazon DynamoDB, and Amazon EFS across 20 accounts. The company needs a single place to define backup schedules and retention, and backups must be copied to a separate account. Which solution requires the LEAST operational overhead?",
    vi: "Một công ty chạy EBS, RDS, DynamoDB và EFS trên 20 account. Công ty cần một nơi duy nhất để định nghĩa lịch sao lưu và retention, và backup phải được copy sang một account riêng. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Use AWS Backup with backup policies in AWS Organizations and cross-account copy", "Dùng AWS Backup với backup policy trong AWS Organizations và cross-account copy"],
      ["Write AWS Lambda functions in each account that create and copy snapshots on a schedule", "Viết Lambda function ở từng account để tạo và copy snapshot theo lịch"],
      ["Use Amazon Data Lifecycle Manager for all four services", "Dùng Amazon Data Lifecycle Manager cho cả bốn dịch vụ"],
      ["Enable S3 Cross-Region Replication in every account", "Bật S3 Cross-Region Replication ở mọi account"],
    ],
    ans: [0],
    exp: "Sao lưu tập trung nhiều dịch vụ, nhiều account, có copy cross-account → AWS Backup + backup policy của Organizations.",
    why: [
      "Đúng: một dịch vụ managed bao cả bốn loại tài nguyên, policy tập trung và copy sang account khác.",
      "Sai: tự viết và bảo trì code ở 20 account cho bốn dịch vụ là nhiều công nhất.",
      "Sai: Data Lifecycle Manager chỉ quản lý EBS snapshot và AMI.",
      "Sai: CRR chỉ nhân bản object S3, không sao lưu EBS, RDS, DynamoDB, EFS.",
    ],
  },
  {
    id: "d1-110", d: 1, lvl: 2, // 1.3 1-10
    en: "After a ransomware incident at a competitor, a company wants to guarantee that its backups in AWS Backup cannot be deleted or altered by anyone, including a compromised administrator account, until their retention period ends. Which solution meets this requirement?",
    vi: "Sau vụ ransomware ở một đối thủ, một công ty muốn bảo đảm backup trong AWS Backup không thể bị xóa hay sửa bởi bất kỳ ai, kể cả tài khoản quản trị bị xâm nhập, cho tới khi hết retention. Giải pháp nào đáp ứng?",
    opts: [
      ["Encrypt the backup vault with a customer managed KMS key", "Mã hóa backup vault bằng customer managed KMS key"],
      ["Configure AWS Backup Vault Lock in compliance mode on the backup vault", "Cấu hình AWS Backup Vault Lock ở compliance mode cho backup vault"],
      ["Configure AWS Backup Vault Lock in governance mode on every backup vault", "Cấu hình AWS Backup Vault Lock ở governance mode cho mọi backup vault"],
      ["Tag the recovery points as critical", "Gắn tag critical cho các recovery point"],
    ],
    ans: [1],
    exp: "Backup bất biến, không ai gỡ được → Vault Lock compliance mode: sau thời gian grace, vault và lock không thể bị thay đổi hay xóa bởi bất kỳ user nào hay bởi AWS.",
    why: [
      "Sai: mã hóa bảo vệ tính bí mật, admin bị xâm nhập vẫn xóa được recovery point.",
      "Đúng: compliance mode làm vault bất biến với mọi người sau thời gian grace.",
      "Sai: governance mode cho người có đủ quyền IAM gỡ lock.",
      "Sai: tag không ngăn được thao tác xóa.",
    ],
  },
  {
    id: "d1-111", d: 1, lvl: 2, // 1.3 1-10
    en: "A company must keep a copy of its S3 data in a second AWS Region for compliance. Auditors require proof that new objects are replicated within a predictable time frame. Which solution meets these requirements?",
    vi: "Một công ty phải giữ một bản sao dữ liệu S3 ở Region thứ hai vì yêu cầu compliance. Kiểm toán viên cần bằng chứng rằng object mới được nhân bản trong một khoảng thời gian dự đoán được. Giải pháp nào đáp ứng?",
    opts: [
      ["Run the aws s3 sync command every night from an EC2 instance", "Chạy lệnh aws s3 sync mỗi đêm từ một EC2 instance"],
      ["Enable S3 Versioning on the source bucket only", "Chỉ bật S3 Versioning ở bucket nguồn"],
      ["Configure S3 Cross-Region Replication with S3 Replication Time Control", "Cấu hình S3 Cross-Region Replication kèm S3 Replication Time Control"],
      ["Create an S3 Lifecycle rule that transitions objects to a bucket in another Region", "Tạo S3 Lifecycle rule chuyển object sang bucket ở Region khác"],
    ],
    ans: [2],
    exp: "Nhân bản sang Region khác + cam kết thời gian → CRR với S3 Replication Time Control (SLA trong 15 phút, có metric theo dõi).",
    why: [
      "Sai: sync hằng đêm có độ trễ tới 24 giờ và phải tự vận hành.",
      "Sai: Versioning là điều kiện cần của replication nhưng tự nó không sao chép sang Region khác.",
      "Đúng: CRR sao chép sang Region khác và RTC cho thời gian nhân bản có cam kết, có metric.",
      "Sai: Lifecycle đổi storage class hoặc xóa, không chuyển object sang Region khác.",
    ],
  },
  {
    id: "d1-112", d: 1, lvl: 1, // 1.3 1-10
    en: "A company wants to make sure that no S3 bucket in any account of its organization can ever be made public, regardless of bucket policies that teams create. Which solution meets this requirement with the LEAST effort?",
    vi: "Một công ty muốn bảo đảm không S3 bucket nào ở bất kỳ account nào trong organization có thể bị mở public, bất kể bucket policy các đội tạo ra. Giải pháp nào ít công sức nhất?",
    opts: [
      ["Review every bucket policy in every account manually each week and fix the public ones", "Rà soát thủ công mọi bucket policy ở mọi account mỗi tuần và sửa cái nào public"],
      ["Enable default encryption on all buckets", "Bật default encryption cho mọi bucket"],
      ["Enable S3 Versioning on all buckets", "Bật S3 Versioning cho mọi bucket"],
      ["Enable S3 Block Public Access at the organization or account level", "Bật S3 Block Public Access ở mức organization hoặc account"],
    ],
    ans: [3],
    exp: "Block Public Access ghi đè mọi policy và ACL public; đặt được ở mức organization và account nên áp cho mọi bucket hiện tại lẫn tương lai.",
    why: [
      "Sai: thủ công, chậm và vẫn có khoảng thời gian bucket bị mở.",
      "Sai: mã hóa không ngăn việc cấp quyền public.",
      "Sai: Versioning bảo vệ khỏi xóa, không ngăn truy cập public.",
      "Đúng: một thiết lập ở mức cao chặn truy cập public cho mọi bucket.",
    ],
  },
  {
    id: "d1-113", d: 1, lvl: 2, // 1.3 1-10
    en: "A shared S3 bucket holds data sets for more than 30 applications. Each application needs different permissions on different prefixes, and the single bucket policy has become difficult to manage. Which solution simplifies access management?",
    vi: "Một S3 bucket dùng chung chứa các bộ dữ liệu cho hơn 30 ứng dụng. Mỗi ứng dụng cần quyền khác nhau trên các prefix khác nhau, và một bucket policy duy nhất đã trở nên khó quản lý. Giải pháp nào đơn giản hóa việc quản lý truy cập?",
    opts: [
      ["Create an S3 access point for each application with its own access point policy", "Tạo S3 access point cho từng ứng dụng, mỗi cái có access point policy riêng"],
      ["Enable S3 Transfer Acceleration", "Bật S3 Transfer Acceleration"],
      ["Enable ACLs on the bucket and set an ACL on every object", "Bật ACL cho bucket và đặt ACL trên từng object"],
      ["Create a presigned URL for every object", "Tạo presigned URL cho từng object"],
    ],
    ans: [0],
    exp: "Một bucket, nhiều ứng dụng với quyền khác nhau → S3 access point: mỗi access point là endpoint có tên với policy riêng.",
    why: [
      "Đúng: tách quyền theo ứng dụng vào từng access point policy thay vì một bucket policy khổng lồ.",
      "Sai: Transfer Acceleration tăng tốc truyền, không quản lý quyền.",
      "Sai: AWS khuyến nghị giữ ACL tắt; quản lý ACL từng object còn khó hơn.",
      "Sai: presigned URL là quyền tạm thời cho từng object, không hợp cho truy cập thường xuyên của ứng dụng.",
    ],
  },
  {
    id: "d1-114", d: 1, lvl: 2, // 1.3 1-10
    en: "A company's analysts query a data lake on Amazon S3 with Amazon Athena. The marketing team must not see the columns that contain phone numbers, while the finance team needs all columns. Which solution meets these requirements with the LEAST operational overhead?",
    vi: "Các analyst của một công ty truy vấn data lake trên S3 bằng Amazon Athena. Đội marketing không được thấy các cột chứa số điện thoại, còn đội tài chính cần mọi cột. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Maintain a second copy of the data set that does not contain the phone number columns", "Duy trì bản sao thứ hai của bộ dữ liệu, không chứa cột số điện thoại"],
      ["Use AWS Lake Formation to grant column-level permissions on the tables", "Dùng AWS Lake Formation cấp quyền mức cột trên các bảng"],
      ["Use S3 bucket policies to restrict access by prefix", "Dùng S3 bucket policy giới hạn truy cập theo prefix"],
      ["Encrypt the phone number columns with SSE-S3", "Mã hóa các cột số điện thoại bằng SSE-S3"],
    ],
    ans: [1],
    exp: "Phân quyền tới cột, hàng, ô cho data lake → AWS Lake Formation.",
    why: [
      "Sai: nhân đôi dữ liệu tốn chi phí và phải đồng bộ liên tục.",
      "Đúng: Lake Formation quản lý tập trung quyền mức cột và Athena tuân theo.",
      "Sai: bucket policy hoạt động ở mức object và prefix, không thấy được cột bên trong file.",
      "Sai: SSE-S3 mã hóa cả object, không mã hóa riêng cột và không phân biệt người đọc.",
    ],
  },
  {
    id: "d1-115", d: 1, lvl: 1, // 1.3 1-10
    en: "A company configures S3 Cross-Region Replication on a bucket that already contains 5 million objects. A week later, the team notices that only objects uploaded after the configuration exist in the destination bucket. How should the team replicate the existing objects?",
    vi: "Một công ty cấu hình S3 Cross-Region Replication trên bucket đã có sẵn 5 triệu object. Một tuần sau, đội nhận thấy bucket đích chỉ có các object upload sau khi cấu hình. Đội nên nhân bản các object có sẵn bằng cách nào?",
    opts: [
      ["Disable and re-enable S3 Versioning on the source bucket", "Tắt rồi bật lại S3 Versioning ở bucket nguồn"],
      ["Wait, because existing objects are replicated within 30 days", "Chờ, vì object có sẵn được nhân bản trong vòng 30 ngày"],
      ["Use S3 Batch Replication", "Dùng S3 Batch Replication"],
      ["Enable S3 Transfer Acceleration on the source bucket", "Bật S3 Transfer Acceleration ở bucket nguồn"],
    ],
    ans: [2],
    exp: "Live replication không nhân bản object đã có trước khi cấu hình. Để nhân bản chúng, dùng S3 Batch Replication.",
    why: [
      "Sai: Versioning đã bật thì không tắt được, chỉ suspend; và việc này không kích hoạt nhân bản object cũ.",
      "Sai: không có cơ chế tự nhân bản object cũ theo thời gian.",
      "Đúng: Batch Replication nhân bản theo yêu cầu các object đã tồn tại.",
      "Sai: Transfer Acceleration tăng tốc upload từ client, không liên quan replication.",
    ],
  },
  {
    id: "d1-116", d: 1, lvl: 1, // 1.3 1-10
    en: "An employee accidentally overwrote and then deleted important objects in an S3 bucket. The company wants to be able to recover from such mistakes in the future. Which solution meets this requirement?",
    vi: "Một nhân viên lỡ ghi đè rồi xóa các object quan trọng trong một S3 bucket. Công ty muốn sau này phục hồi được khỏi những lỗi như vậy. Giải pháp nào đáp ứng?",
    opts: [
      ["Enable S3 Transfer Acceleration", "Bật S3 Transfer Acceleration"],
      ["Enable server access logging", "Bật server access logging"],
      ["Enable default encryption with SSE-KMS", "Bật default encryption SSE-KMS"],
      ["Enable S3 Versioning on the bucket", "Bật S3 Versioning cho bucket"],
    ],
    ans: [3],
    exp: "Chống ghi đè và xóa nhầm → S3 Versioning: ghi đè tạo phiên bản mới, xóa chỉ thêm delete marker, bản cũ khôi phục được.",
    why: [
      "Sai: Transfer Acceleration chỉ tăng tốc truyền dữ liệu.",
      "Sai: log cho biết ai xóa nhưng không khôi phục được object.",
      "Sai: mã hóa không giữ lại phiên bản cũ.",
      "Đúng: Versioning giữ mọi phiên bản nên lấy lại được bản trước khi ghi đè hoặc xóa.",
    ],
  },
  {
    id: "d1-117", d: 1, lvl: 1, // 1.3 1-10
    en: "A company must be able to restore an Amazon DynamoDB table to its state at any second within the last two weeks after an application bug corrupts data. Which solution meets this requirement with the LEAST operational overhead?",
    vi: "Một công ty phải khôi phục được một bảng DynamoDB về trạng thái tại bất kỳ giây nào trong hai tuần gần nhất khi lỗi ứng dụng làm hỏng dữ liệu. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Enable point-in-time recovery on the table", "Bật point-in-time recovery cho bảng"],
      ["Export the table to Amazon S3 once a day", "Export bảng ra S3 mỗi ngày một lần"],
      ["Create on-demand backups every hour with a Lambda function", "Tạo on-demand backup mỗi giờ bằng Lambda function"],
      ["Enable DynamoDB global tables", "Bật DynamoDB global tables"],
    ],
    ans: [0],
    exp: "Khôi phục tới từng giây trong khoảng gần đây → DynamoDB point-in-time recovery (tối đa 35 ngày).",
    why: [
      "Đúng: PITR cho điểm khôi phục chi tiết tới từng giây trong tối đa 35 ngày.",
      "Sai: export hằng ngày chỉ cho điểm khôi phục cách nhau 24 giờ.",
      "Sai: backup mỗi giờ không đạt mức “từng giây” và phải tự vận hành.",
      "Sai: global tables nhân bản cả dữ liệu hỏng sang Region khác, không phải backup.",
    ],
  },
  {
    id: "d1-118", d: 1, lvl: 2, // 1.3 1-10
    en: "A company keeps application logs in Amazon S3. The logs must be available for immediate analysis for 90 days, retained at the lowest cost for 5 years in total, and then deleted. Which solution meets these requirements with the LEAST operational overhead?",
    vi: "Một công ty lưu log ứng dụng trong Amazon S3. Log phải sẵn sàng để phân tích ngay trong 90 ngày, được giữ với chi phí thấp nhất tổng cộng 5 năm, rồi xóa. Giải pháp nào ít công vận hành nhất?",
    opts: [
      ["Run a scheduled script that moves and deletes objects", "Chạy script theo lịch để chuyển và xóa object"],
      ["Create an S3 Lifecycle rule that transitions objects to S3 Glacier Deep Archive after 90 days and expires them after 5 years", "Tạo S3 Lifecycle rule chuyển object sang S3 Glacier Deep Archive sau 90 ngày và expire sau 5 năm"],
      ["Enable S3 Object Lock in compliance mode for 90 days", "Bật S3 Object Lock compliance mode trong 90 ngày"],
      ["Enable S3 Cross-Region Replication to a second bucket", "Bật S3 Cross-Region Replication sang bucket thứ hai"],
    ],
    ans: [1],
    exp: "Retention theo tuổi object → S3 Lifecycle: transition action để chuyển storage class, expiration action để xóa.",
    why: [
      "Sai: tự viết và vận hành script trong khi S3 có sẵn tính năng managed.",
      "Đúng: một rule lo cả chuyển sang lớp lưu trữ rẻ nhất lẫn xóa khi hết hạn.",
      "Sai: Object Lock chống xóa, không giảm chi phí và không tự xóa sau 5 năm.",
      "Sai: replication nhân đôi dữ liệu và chi phí, không quản lý vòng đời.",
    ],
  },
  {
    id: "d1-119", d: 1, lvl: 1, // 1.3 1-10
    en: "A company wants an additional safeguard so that object versions in a versioned S3 bucket cannot be permanently deleted with stolen access keys alone. Which statements about S3 MFA delete are correct? (Choose TWO.)",
    vi: "Một công ty muốn thêm lớp bảo vệ để các phiên bản object trong bucket có versioning không thể bị xóa vĩnh viễn chỉ bằng access key bị đánh cắp. Phát biểu nào về S3 MFA delete là đúng? (Chọn 2.)",
    opts: [
      ["Any IAM user with s3:PutBucketVersioning can enable MFA delete", "IAM user nào có s3:PutBucketVersioning cũng bật được MFA delete"],
      ["MFA delete requires additional authentication to permanently delete an object version", "MFA delete đòi xác thực bổ sung để xóa vĩnh viễn một phiên bản object"],
      ["MFA delete works on buckets that have never had versioning enabled", "MFA delete hoạt động trên bucket chưa từng bật versioning"],
      ["Only the bucket owner's root account can enable MFA delete", "Chỉ root account của chủ bucket bật được MFA delete"],
      ["MFA delete requires additional authentication for every GET request", "MFA delete đòi xác thực bổ sung cho mọi request GET"],
    ],
    ans: [1, 3],
    exp: "MFA delete đòi MFA khi xóa vĩnh viễn một phiên bản hoặc đổi trạng thái versioning; chỉ chủ bucket bằng root account bật được.",
    why: [
      "Sai: IAM user không bật được MFA delete, chỉ root account của chủ bucket.",
      "Đúng: xóa vĩnh viễn phiên bản là một trong hai thao tác cần MFA.",
      "Sai: MFA delete là tính năng của S3 Versioning.",
      "Đúng: đây là giới hạn được tài liệu S3 nêu rõ.",
      "Sai: MFA delete không ảnh hưởng thao tác đọc.",
    ],
  },
  {
    id: "d1-120", d: 1, lvl: 2, // 1.3 1-10
    en: "A company replicates an S3 bucket to another Region for disaster recovery. A faulty job overwrites thousands of objects with corrupted data in the source bucket, and the corrupted versions are replicated. Which capability allows the company to recover the correct data?",
    vi: "Một công ty nhân bản một S3 bucket sang Region khác để disaster recovery. Một job lỗi ghi đè hàng nghìn object bằng dữ liệu hỏng ở bucket nguồn, và các phiên bản hỏng cũng được nhân bản. Khả năng nào cho phép công ty lấy lại dữ liệu đúng?",
    opts: [
      ["S3 Replication Time Control", "S3 Replication Time Control"],
      ["S3 Transfer Acceleration", "S3 Transfer Acceleration"],
      ["Restoring the previous object versions, because replication requires S3 Versioning on both buckets", "Khôi phục phiên bản object trước đó, vì replication yêu cầu S3 Versioning ở cả hai bucket"],
      ["S3 Block Public Access", "S3 Block Public Access"],
    ],
    ans: [2],
    exp: "Replication không thay thế backup vì dữ liệu hỏng cũng được sao chép. Nhưng replication yêu cầu Versioning ở cả hai bucket, nên phiên bản cũ vẫn còn để khôi phục.",
    why: [
      "Sai: RTC chỉ cam kết thời gian nhân bản, dữ liệu hỏng được sao chép càng nhanh.",
      "Sai: Transfer Acceleration chỉ tăng tốc upload.",
      "Đúng: phiên bản trước khi bị ghi đè vẫn tồn tại nhờ Versioning và khôi phục được.",
      "Sai: Block Public Access chặn truy cập public, không khôi phục dữ liệu.",
    ],
  },
  // ── END ──
]);
