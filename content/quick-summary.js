/* Quick summary cheat sheets per domain (Lessons → Quick summary): [{ t: title, h: html }]. */
(window.CLF = window.CLF || {}).lessons = {
  "1": [
    {
      t: "Domain 1 trong đề thi và cách đọc câu hỏi bảo mật",
      h: `
<ul><li><b>Design Secure Architectures chiếm 30%</b> số câu tính điểm, là domain lớn nhất. Ba task: 1.1 truy cập an toàn tới tài nguyên, 1.2 workload và ứng dụng an toàn, 1.3 bảo mật dữ liệu.</li>
<li>Thứ tự ưu tiên khi chọn đáp án: <b>role và credential tạm thời</b> hơn access key; <b>dịch vụ managed</b> hơn tự dựng; <b>quyền hẹp nhất</b> đủ dùng; <b>đường riêng</b> (VPC endpoint) hơn đi qua internet.</li>
<li>Từ khóa quyết định: <i>LEAST operational overhead</i> → dịch vụ managed, tính năng có sẵn. <i>MOST secure</i> → không credential dài hạn, không cổng mở, mã hóa bằng khóa tự kiểm soát. <i>centrally</i> → Organizations, Control Tower, Firewall Manager, Identity Center.</li>
<li>Explicit Deny luôn thắng Allow. Không có Allow nào thì mặc định là Deny.</li></ul>`,
    },
    {
      t: "Danh tính và quyền: yêu cầu → lời giải",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Ứng dụng trên EC2, Lambda, ECS gọi dịch vụ AWS</td><td><b>IAM role</b> (instance profile, execution role, task role), không lưu access key</td></tr>
<tr><td>Nhân viên đăng nhập nhiều account bằng danh tính công ty</td><td><b>IAM Identity Center</b> + permission set, nối AD hoặc IdP ngoài</td></tr>
<tr><td>Khách hàng của app đăng ký, đăng nhập, social login</td><td><b>Cognito user pool</b></td></tr>
<tr><td>Người dùng app cần gọi thẳng S3, DynamoDB</td><td><b>Cognito identity pool</b> đổi token lấy credential tạm thời</td></tr>
<tr><td>Account A truy cập tài nguyên account B</td><td>Role ở B + <b>sts:AssumeRole</b>, hoặc resource-based policy. Hai phía đều phải cho phép</td></tr>
<tr><td>Đối tác SaaS truy cập account của bạn</td><td>Cross-account role + <b>external ID</b></td></tr>
<tr><td>Cho dev tự tạo role nhưng không vượt quyền</td><td><b>Permissions boundary</b> (không tự cấp quyền)</td></tr>
<tr><td>Tìm tài nguyên bị chia sẻ ra ngoài, quyền không dùng</td><td><b>IAM Access Analyzer</b></td></tr>
<tr><td>Ứng dụng Windows cần Active Directory thật, trust với on-premises</td><td><b>AWS Managed Microsoft AD</b>. Chỉ chuyển tiếp về AD on-premises: <b>AD Connector</b></td></tr></table>
<p>Phiên role: cấu hình được từ 1 đến 12 giờ; <b>role chaining bị giới hạn 1 giờ</b>.</p>`,
    },
    {
      t: "Nhiều account: Organizations, SCP, Control Tower, AWS RAM",
      h: `
<table><tr><th>Yêu cầu</th><th>Chọn</th></tr>
<tr><td>Cấm mọi account dùng Region ngoài danh sách, cấm tắt CloudTrail</td><td><b>SCP</b> gắn vào OU hoặc root của organization</td></tr>
<tr><td>Dựng nhanh môi trường nhiều account có guardrail</td><td><b>AWS Control Tower</b> (landing zone, Account Factory)</td></tr>
<tr><td>Dùng chung subnet, transit gateway giữa các account</td><td><b>AWS RAM</b> (trong organization không cần lời mời, không thêm phí)</td></tr>
<tr><td>Log API của mọi account về một nơi</td><td><b>Organization trail</b> của CloudTrail + bucket ở account log riêng</td></tr>
<tr><td>Chỉ principal trong organization đọc được bucket</td><td>Bucket policy với <b>aws:PrincipalOrgID</b></td></tr></table>
<ul><li>SCP <b>không cấp quyền</b>, chỉ đặt trần; vẫn cần IAM policy cho phép.</li>
<li>SCP <b>không ảnh hưởng</b> user và role của management account; có áp lên root user của member account.</li>
<li>SCP chỉ có khi organization bật all features.</li>
<li>Control Tower có ba loại control: preventive (SCP, RCP), detective (AWS Config rules), proactive (CloudFormation hooks).</li></ul>`,
    },
    {
      t: "Bảo mật mạng VPC",
      h: `
<table><tr><th></th><th>Security group</th><th>Network ACL</th></tr>
<tr><td>Mức áp dụng</td><td>Network interface của instance</td><td>Subnet</td></tr>
<tr><td>Trạng thái</td><td><b>Stateful</b>: lưu lượng trả về tự được phép</td><td><b>Stateless</b>: phải mở cả hai chiều</td></tr>
<tr><td>Loại rule</td><td>Chỉ Allow</td><td>Allow và <b>Deny</b></td></tr>
<tr><td>Đánh giá</td><td>Xét mọi rule</td><td>Theo số thứ tự, từ nhỏ nhất</td></tr>
<tr><td>Dùng khi</td><td>Cho phép tầng web gọi tầng app (tham chiếu security group)</td><td>Chặn một IP hoặc dải IP cụ thể</td></tr></table>
<table><tr><th>Yêu cầu</th><th>Chọn</th></tr>
<tr><td>Private subnet tải bản vá từ internet, không nhận kết nối vào</td><td><b>NAT gateway</b> ở public subnet (mỗi AZ một cái để chịu lỗi AZ)</td></tr>
<tr><td>Tới S3, DynamoDB không qua internet, không thêm phí</td><td><b>Gateway endpoint</b></td></tr>
<tr><td>Tới dịch vụ AWS khác hoặc dịch vụ của đối tác bằng IP riêng</td><td><b>Interface endpoint</b> (AWS PrivateLink)</td></tr>
<tr><td>Quản trị EC2 không mở cổng 22, không bastion</td><td><b>Session Manager</b></td></tr>
<tr><td>Ghi lại lưu lượng IP để điều tra</td><td><b>VPC Flow Logs</b> → CloudWatch Logs, S3 hoặc Data Firehose</td></tr>
<tr><td>Lọc outbound theo tên miền, IDS/IPS cho cả VPC</td><td><b>AWS Network Firewall</b></td></tr>
<tr><td>Nối on-premises nhanh, có mã hóa, qua internet</td><td><b>Site-to-Site VPN</b> (2 tunnel mỗi kết nối)</td></tr>
<tr><td>Đường riêng ổn định tới AWS</td><td><b>Direct Connect</b> (mặc định không mã hóa; thêm VPN hoặc MACsec)</td></tr></table>
<p>VPC peering không hỗ trợ transitive; nhiều VPC và on-premises thì dùng transit gateway.</p>`,
    },
    {
      t: "Chống tấn công từ bên ngoài",
      h: `
<table><tr><th>Mối đe dọa trong đề</th><th>Chọn</th></tr>
<tr><td>SQL injection, cross-site scripting</td><td><b>AWS WAF</b> managed rules</td></tr>
<tr><td>HTTP flood từ một số IP</td><td>AWS WAF <b>rate-based rule</b></td></tr>
<tr><td>Chặn theo quốc gia</td><td>CloudFront <b>geo restriction</b> hoặc WAF geo match</td></tr>
<tr><td>DDoS tầng 3, tầng 4 phổ biến</td><td><b>Shield Standard</b> (tự động, không thêm phí)</td></tr>
<tr><td>DDoS lớn, cần đội phản ứng của AWS và bảo vệ chi phí</td><td><b>Shield Advanced</b></td></tr>
<tr><td>Áp cùng bộ rule WAF cho mọi account, cả tài nguyên mới</td><td><b>Firewall Manager</b> (cần Organizations)</td></tr>
<tr><td>Chỉ CloudFront đọc được bucket S3</td><td><b>Origin access control (OAC)</b></td></tr>
<tr><td>Nội dung trả phí: một file</td><td>CloudFront <b>signed URL</b></td></tr>
<tr><td>Nội dung trả phí: nhiều file, giữ nguyên URL</td><td>CloudFront <b>signed cookie</b></td></tr></table>
<p>AWS WAF gắn vào CloudFront, ALB, API Gateway, AppSync, Cognito user pool; <b>không gắn trực tiếp vào NLB</b>. Shield Advanced bảo vệ NLB qua Elastic IP.</p>`,
    },
    {
      t: "Phát hiện, kiểm toán, tuân thủ",
      h: `
<table><tr><th>Câu hỏi</th><th>Dịch vụ</th></tr>
<tr><td>Có hành vi độc hại, instance bị xâm nhập không?</td><td><b>GuardDuty</b> (CloudTrail, VPC flow logs, DNS logs)</td></tr>
<tr><td>Bucket S3 nào chứa PII?</td><td><b>Macie</b></td></tr>
<tr><td>EC2, image ECR, Lambda có lỗ hổng phần mềm không?</td><td><b>Inspector</b></td></tr>
<tr><td>Nguyên nhân gốc của một finding?</td><td><b>Detective</b></td></tr>
<tr><td>Một màn hình cho mọi finding và điểm theo chuẩn</td><td><b>Security Hub</b> (tài liệu gọi là Security Hub CSPM)</td></tr>
<tr><td>Ai đã gọi API này, lúc nào?</td><td><b>CloudTrail</b> (event history 90 ngày; trail để lưu lâu hơn)</td></tr>
<tr><td>Log có bị sửa sau khi ghi không?</td><td>CloudTrail <b>log file validation</b></td></tr>
<tr><td>Cấu hình tài nguyên có đúng quy định không, đã đổi thế nào?</td><td><b>AWS Config</b> rules + remediation</td></tr>
<tr><td>Báo cáo SOC, ISO của AWS cho kiểm toán viên</td><td><b>AWS Artifact</b></td></tr></table>`,
    },
    {
      t: "Mã hóa và quản lý khóa",
      h: `
<table><tr><th>Yêu cầu</th><th>Chọn</th></tr>
<tr><td>Mã hóa S3, không quản lý gì</td><td><b>SSE-S3</b> (mặc định cho mọi object mới)</td></tr>
<tr><td>Kiểm soát ai dùng khóa, có audit trong CloudTrail</td><td><b>SSE-KMS</b> với customer managed key; bật <b>S3 Bucket Key</b> để giảm chi phí request KMS</td></tr>
<tr><td>Hai lớp mã hóa theo quy định</td><td><b>DSSE-KMS</b></td></tr>
<tr><td>Mã hóa trước khi dữ liệu rời ứng dụng</td><td><b>Client-side encryption</b></td></tr>
<tr><td>HSM dành riêng, single-tenant</td><td><b>AWS CloudHSM</b> (hoặc KMS custom key store)</td></tr>
<tr><td>Cùng một khóa ở nhiều Region</td><td>KMS <b>multi-Region key</b></td></tr>
<tr><td>Bắt buộc HTTPS tới bucket</td><td>Bucket policy Deny khi <b>aws:SecureTransport</b> là false</td></tr>
<tr><td>Chứng chỉ TLS tự gia hạn cho ALB, CloudFront</td><td><b>ACM</b> (CloudFront: chứng chỉ ở us-east-1)</td></tr>
<tr><td>Mã hóa RDS đang chạy chưa mã hóa</td><td>Snapshot → copy có mã hóa → restore</td></tr></table>
<ul><li>AWS managed key: tự rotation mỗi năm. Customer managed key: rotation tùy chọn, mặc định 365 ngày, chỉ với khóa symmetric do KMS tạo.</li>
<li>Xóa KMS key: thời gian chờ 7–30 ngày, mặc định 30.</li>
<li>Chia sẻ snapshot đã mã hóa cho account khác: phải dùng và chia sẻ customer managed key.</li>
<li>Chứng chỉ import vào ACM không được tự gia hạn.</li></ul>`,
    },
    {
      t: "Bảo vệ dữ liệu: truy cập, lưu giữ, sao lưu, nhân bản",
      h: `
<table><tr><th>Yêu cầu</th><th>Chọn</th></tr>
<tr><td>Không bucket nào được public</td><td><b>S3 Block Public Access</b> ở mức account hoặc organization</td></tr>
<tr><td>Cho người ngoài tải hoặc upload một object trong thời gian ngắn</td><td><b>Presigned URL</b></td></tr>
<tr><td>Nhiều ứng dụng, mỗi ứng dụng một quyền riêng trên cùng bucket</td><td><b>S3 Access Points</b></td></tr>
<tr><td>Không ai, kể cả root, xóa được trong thời gian lưu giữ</td><td><b>S3 Object Lock compliance mode</b></td></tr>
<tr><td>Khóa nhưng người có quyền đặc biệt vẫn gỡ được</td><td>Object Lock <b>governance mode</b></td></tr>
<tr><td>Giữ vô thời hạn cho tới khi điều tra xong</td><td><b>Legal hold</b></td></tr>
<tr><td>Khôi phục object bị ghi đè hoặc xóa nhầm</td><td><b>S3 Versioning</b> (+ MFA delete)</td></tr>
<tr><td>Chuyển lớp lưu trữ, xóa sau N năm</td><td><b>S3 Lifecycle</b></td></tr>
<tr><td>Chính sách backup tập trung nhiều dịch vụ, nhiều account</td><td><b>AWS Backup</b>; chống xóa backup: <b>Vault Lock</b></td></tr>
<tr><td>Bản sao ở Region khác, có cam kết thời gian</td><td><b>S3 CRR</b> + Replication Time Control (99,9% trong 15 phút)</td></tr>
<tr><td>Quyền mức cột, hàng trên data lake</td><td><b>AWS Lake Formation</b></td></tr></table>
<ul><li>Object Lock và Replication đều cần Versioning. Replication không tự sao object có sẵn (dùng S3 Batch Replication) và mặc định không sao delete marker.</li>
<li>RDS automated backup: giữ 0–35 ngày. DynamoDB PITR: tới 35 ngày.</li></ul>`,
    },
  ],
  "2": [
    {
      t: "Tách rời thành phần: SQS, SNS, EventBridge, Step Functions, Amazon MQ",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td><b>Decouple</b> hai tầng, đệm tải đột biến, xử lý bất đồng bộ</td><td><b>Amazon SQS</b> (consumer tự kéo; scale worker theo độ dài queue)</td></tr>
<tr><td>Đúng <b>thứ tự</b>, <b>không trùng</b> (exactly-once)</td><td><b>SQS FIFO</b> (300 giao dịch/giây mỗi API action, 3.000 message/giây khi batch)</td></tr>
<tr><td>Một sự kiện tới <b>nhiều</b> hệ thống (<b>fan-out</b>)</td><td><b>SNS topic</b> + mỗi hệ thống một SQS queue; lọc bằng filter policy</td></tr>
<tr><td>Message lỗi lặp lại, không được chặn queue</td><td><b>Dead-letter queue</b> (maxReceiveCount), cùng account và Region với queue nguồn</td></tr>
<tr><td>Message bị xử lý <b>hai lần</b></td><td>Tăng <b>visibility timeout</b> (mặc định 30 giây, tối đa 12 giờ)</td></tr>
<tr><td>Giảm số lần nhận rỗng</td><td><b>Long polling</b> (chờ tối đa 20 giây)</td></tr>
<tr><td>Phản ứng với event của dịch vụ AWS, đối tác <b>SaaS</b>, chạy theo <b>lịch</b></td><td><b>Amazon EventBridge</b> (rule, Scheduler, archive và replay)</td></tr>
<tr><td><b>Điều phối</b> nhiều bước: rẽ nhánh, retry, chờ phê duyệt</td><td><b>AWS Step Functions</b> (Standard: tới một năm; Express: tới năm phút)</td></tr>
<tr><td>Giữ nguyên code <b>JMS/AMQP/MQTT</b> khi di chuyển</td><td><b>Amazon MQ</b> (ActiveMQ, RabbitMQ)</td></tr>
<tr><td>Đồng bộ dữ liệu <b>SaaS</b> (Salesforce…) với S3/Redshift, không code</td><td><b>Amazon AppFlow</b></td></tr>
</table>
<p>Giới hạn SQS cần nhớ: message tối đa 1 MiB, giữ mặc định 4 ngày (tối đa 14 ngày), delay tối đa 15 phút, một batch tối đa 10 message.</p>
`,
    },
    {
      t: "Tính toán: Lambda, container hay EC2",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Code ngắn chạy theo event, không quản lý máy chủ</td><td><b>AWS Lambda</b> (tối đa 1.800 giây mỗi lần gọi; bộ nhớ 128 MB đến 10.240 MB)</td></tr>
<tr><td>Chạy lâu hơn giới hạn Lambda, hoặc cần tiến trình chạy liên tục</td><td>Container trên <b>AWS Fargate</b> (ECS/EKS), AWS Batch hoặc EC2</td></tr>
<tr><td>Giảm <b>cold start</b></td><td><b>Provisioned concurrency</b></td></tr>
<tr><td>Chạy container với <b>ít vận hành nhất</b></td><td><b>Amazon ECS trên Fargate</b></td></tr>
<tr><td>Đã dùng <b>Kubernetes</b>, cần API/công cụ chuẩn</td><td><b>Amazon EKS</b></td></tr>
<tr><td>Lưu, quét, sao chép container image</td><td><b>Amazon ECR</b></td></tr>
<tr><td>Container cần lưu trữ dùng chung, bền, nhiều AZ</td><td><b>Amazon EFS</b></td></tr>
<tr><td>Đưa ứng dụng web lên nhanh, AWS tự dựng hạ tầng</td><td><b>AWS Elastic Beanstalk</b></td></tr>
<tr><td>API serverless có throttling, API key, cache</td><td><b>Amazon API Gateway</b> + Lambda (timeout tích hợp REST mặc định tối đa 29 giây)</td></tr>
<tr><td>Lambda làm cạn kết nối database</td><td><b>RDS Proxy</b> (gom và chia sẻ kết nối)</td></tr>
<tr><td>Lambda async thất bại sau các lần retry</td><td>Dead-letter queue hoặc on-failure destination (mặc định thử lại thêm 2 lần)</td></tr>
</table>
`,
    },
    {
      t: "Load balancer: ALB, NLB hay GWLB",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>HTTP/HTTPS, định tuyến theo <b>path</b> hoặc <b>host</b>, target là Lambda, xác thực người dùng</td><td><b>Application Load Balancer</b> (lớp 7)</td></tr>
<tr><td>TCP/UDP, <b>hàng triệu request mỗi giây</b>, độ trễ cực thấp, <b>IP tĩnh</b> mỗi AZ, PrivateLink</td><td><b>Network Load Balancer</b> (lớp 4)</td></tr>
<tr><td>Chèn <b>thiết bị ảo bảo mật</b> của bên thứ ba (firewall, IDS/IPS)</td><td><b>Gateway Load Balancer</b> (lớp 3, GENEVE cổng 6081)</td></tr>
<tr><td>Giữ người dùng về cùng một target</td><td><b>Sticky sessions</b> trên ALB (client phải hỗ trợ cookie)</td></tr>
<tr><td>Chờ request đang xử lý xong trước khi gỡ target</td><td><b>Deregistration delay</b> (connection draining, mặc định 300 giây)</td></tr>
<tr><td>Chia đều traffic cho mọi target ở mọi AZ</td><td><b>Cross-zone load balancing</b> (ALB luôn bật; NLB và GWLB mặc định tắt)</td></tr>
<tr><td>Cửa vào toàn cầu, <b>hai IP tĩnh</b>, failover đa Region không phụ thuộc DNS</td><td><b>AWS Global Accelerator</b> trước ALB/NLB</td></tr>
</table>
<p>ALB bắt buộc bật ít nhất hai Availability Zone.</p>
`,
    },
    {
      t: "EC2 Auto Scaling: chọn kiểu scale",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Giữ một chỉ số quanh mức mục tiêu (ví dụ CPU 50%)</td><td><b>Target tracking scaling</b> (đơn giản nhất, nên chọn trước)</td></tr>
<tr><td>Phản ứng khác nhau theo mức vượt ngưỡng</td><td><b>Step scaling</b></td></tr>
<tr><td>Biết trước thời điểm tải tăng (9 giờ sáng, đợt khuyến mãi)</td><td><b>Scheduled scaling</b></td></tr>
<tr><td>Tải lặp lại theo ngày/tuần, cần có máy <b>trước</b> khi tải tới</td><td><b>Predictive scaling</b></td></tr>
<tr><td>Scale worker theo lượng việc trong queue</td><td>Chỉ số <b>backlog per instance</b> từ SQS + target tracking</td></tr>
<tr><td>Instance khởi động lâu</td><td><b>Warm pool</b> (instance đã khởi tạo sẵn)</td></tr>
<tr><td>Chạy script trước khi instance vào hoặc rời nhóm</td><td><b>Lifecycle hook</b> (timeout mặc định một giờ)</td></tr>
<tr><td>Thay instance khi ứng dụng lỗi dù máy vẫn chạy</td><td>Bật <b>ELB health check</b> cho Auto Scaling group</td></tr>
<tr><td>Đưa AMI mới ra toàn nhóm</td><td>Launch template phiên bản mới + <b>instance refresh</b></td></tr>
<tr><td>Instance bị đánh dấu unhealthy khi đang khởi động</td><td>Tăng <b>health check grace period</b></td></tr>
</table>
<p>Dùng <b>launch template</b> (launch configuration không có đủ tính năng mới). Cooldown mặc định của simple scaling: 300 giây.</p>
`,
    },
    {
      t: "Tăng hiệu năng đọc và phân phối toàn cầu",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Giảm tải đọc cho RDS, chấp nhận dữ liệu trễ nhẹ</td><td><b>Read replica</b> (sao chép bất đồng bộ)</td></tr>
<tr><td>Aurora: scale đọc tự động, một endpoint</td><td><b>Aurora Replica</b> (tối đa 15) + Aurora Auto Scaling + reader endpoint</td></tr>
<tr><td>Cache kết quả truy vấn, lưu session</td><td><b>Amazon ElastiCache</b> (lazy loading hoặc write-through)</td></tr>
<tr><td>DynamoDB cần đọc tính bằng micro giây</td><td><b>DynamoDB Accelerator (DAX)</b></td></tr>
<tr><td>Nội dung tĩnh/động cho người dùng toàn cầu</td><td><b>Amazon CloudFront</b> (có origin failover với origin group)</td></tr>
<tr><td>TCP/UDP toàn cầu, IP tĩnh, failover nhanh giữa các Region</td><td><b>AWS Global Accelerator</b></td></tr>
<tr><td>Quá nhiều kết nối tới database, failover trong suốt hơn</td><td><b>RDS Proxy</b></td></tr>
<tr><td>Đối tác gửi file qua SFTP/FTPS vào S3 hoặc EFS</td><td><b>AWS Transfer Family</b></td></tr>
</table>
`,
    },
    {
      t: "High availability cho từng tầng",
      h: `
<table><tr><th>Tầng</th><th>Thiết kế HA</th></tr>
<tr><td>DNS</td><td><b>Route 53</b>: failover routing (active-passive), multivalue (tối đa tám bản ghi khoẻ), health check; tài nguyên private → health check theo CloudWatch alarm</td></tr>
<tr><td>Web/app</td><td><b>ALB + Auto Scaling group</b> trải ít nhất hai AZ, ứng dụng stateless</td></tr>
<tr><td>Một instance không sửa được</td><td><b>EC2 automatic recovery</b> (giữ instance ID, IP) hoặc Auto Scaling group min=max=1</td></tr>
<tr><td>RDS</td><td><b>Multi-AZ</b>: standby đồng bộ, failover tự động (thường 60–120 giây), standby <b>không</b> phục vụ đọc; Multi-AZ DB cluster: một writer và hai reader đọc được</td></tr>
<tr><td>Aurora</td><td>Aurora Replica ở AZ khác (failover thường dưới 60 giây); đa Region: <b>Aurora Global Database</b> (tối đa 10 cụm secondary)</td></tr>
<tr><td>DynamoDB</td><td>Mặc định đa AZ; đa Region ghi ở mọi nơi: <b>global tables</b></td></tr>
<tr><td>File dùng chung</td><td><b>EFS Regional</b> (mount target mỗi AZ); EBS chỉ nằm trong một AZ</td></tr>
<tr><td>Object</td><td><b>S3</b> (ít nhất ba AZ, trừ One Zone-IA); bản sao ở Region khác: Cross-Region Replication</td></tr>
<tr><td>Outbound của private subnet</td><td><b>NAT gateway ở mỗi AZ</b> (hoặc regional NAT gateway)</td></tr>
<tr><td>Phần cứng tách biệt cho vài instance quan trọng</td><td><b>Spread placement group</b> (tối đa bảy instance đang chạy mỗi AZ)</td></tr>
</table>
<p><b>Multi-AZ = sẵn sàng cao. Read replica = scale đọc (và DR khi promote).</b> Đề hay đánh tráo hai khái niệm này.</p>
`,
    },
    {
      t: "Disaster recovery: bốn chiến lược",
      h: `
<table><tr><th>Chiến lược</th><th>Ở Region dự phòng có gì</th><th>RTO/RPO</th><th>Chi phí</th></tr>
<tr><td><b>Backup and restore</b></td><td>Chỉ có backup (và template IaC)</td><td>Giờ</td><td>Thấp nhất</td></tr>
<tr><td><b>Pilot light</b></td><td>Dữ liệu sao chép liên tục; máy chủ ứng dụng <b>tắt</b></td><td>Chục phút</td><td>Thấp</td></tr>
<tr><td><b>Warm standby</b></td><td>Bản <b>thu nhỏ nhưng đầy đủ chức năng</b>, luôn chạy</td><td>Phút</td><td>Trung bình</td></tr>
<tr><td><b>Multi-site active/active</b></td><td>Đủ công suất, phục vụ traffic ở mọi Region</td><td>Gần 0</td><td>Cao nhất</td></tr>
</table>
<p><b>RPO</b> = mất tối đa bao nhiêu dữ liệu (quyết định cách backup/replication). <b>RTO</b> = gián đoạn tối đa bao lâu (quyết định chiến lược).</p>
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Backup tập trung nhiều dịch vụ, copy sang Region/account khác</td><td><b>AWS Backup</b> (backup plan)</td></tr>
<tr><td>Không ai được xoá backup trước hạn</td><td><b>AWS Backup Vault Lock</b> (compliance mode)</td></tr>
<tr><td>DR cho máy chủ on-premises/EC2, RPO giây, RTO phút</td><td><b>AWS Elastic Disaster Recovery</b></td></tr>
<tr><td>Khôi phục về một thời điểm (ghi sai, xoá nhầm)</td><td>RDS automated backups (giữ tối đa 35 ngày), DynamoDB PITR (35 ngày), S3 Versioning</td></tr>
<tr><td>Dựng lại hạ tầng nhanh ở Region khác</td><td><b>AWS CloudFormation</b> (StackSets)</td></tr>
<tr><td>Scale lên được ở Region DR</td><td>Tăng trước <b>service quota</b> ở Region DR</td></tr>
</table>
<p>Replication <b>không thay</b> backup: dữ liệu hỏng hay bị xoá cũng được sao chép sang.</p>
`,
    },
    {
      t: "Giám sát, triển khai an toàn và dịch vụ AI dựng sẵn",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Metric, log, alarm, kích hoạt scale</td><td><b>Amazon CloudWatch</b> (EC2: metric mặc định mỗi 5 phút; detailed monitoring: 1 phút)</td></tr>
<tr><td>Tìm service gây trễ trong chuỗi microservices</td><td><b>AWS X-Ray</b> (trace map)</td></tr>
<tr><td>Sự kiện, bảo trì của AWS ảnh hưởng tài nguyên của bạn</td><td><b>AWS Health Dashboard</b> (+ EventBridge để tự động hoá)</td></tr>
<tr><td>Xem và xin tăng giới hạn dịch vụ</td><td><b>Service Quotas</b></td></tr>
<tr><td>Lỗi throttling khi gọi API</td><td>Retry với <b>exponential backoff</b> và jitter; đệm bằng SQS</td></tr>
<tr><td>Xem trước tác động của lần update stack</td><td>CloudFormation <b>change set</b>; cấu hình bị sửa tay → <b>drift detection</b></td></tr>
<tr><td>Triển khai không đụng instance cũ, rollback nhanh</td><td>Beanstalk <b>immutable</b> hoặc blue/green (swap environment URL)</td></tr>
<tr><td>Văn bản → giọng nói / giọng nói → văn bản</td><td><b>Amazon Polly</b> / <b>Amazon Transcribe</b></td></tr>
<tr><td>Dịch / phân tích cảm xúc, thực thể trong văn bản</td><td><b>Amazon Translate</b> / <b>Amazon Comprehend</b></td></tr>
<tr><td>Trích chữ, bảng, form từ tài liệu scan / phân tích ảnh, video</td><td><b>Amazon Textract</b> / <b>Amazon Rekognition</b></td></tr>
<tr><td>Chatbot / tự huấn luyện mô hình ML</td><td><b>Amazon Lex</b> / <b>Amazon SageMaker AI</b></td></tr>
</table>
`,
    },
  ],
  "3": [
    {
      t: "Domain 3 trong đề thi và cách đọc câu hỏi hiệu năng",
      h: `
<ul><li><b>Design High-Performing Architectures chiếm 24%</b> số câu tính điểm. Năm task: 3.1 storage, 3.2 compute co giãn, 3.3 database, 3.4 mạng, 3.5 nhập và biến đổi dữ liệu.</li>
<li>Đọc đề tìm <b>thước đo</b>: IOPS hay throughput, độ trễ (micro giây, dưới mili giây, mili giây một chữ số), số kết nối đồng thời, người dùng ở đâu, dữ liệu đến theo kiểu nào (real-time, near real-time, batch).</li>
<li>Thứ tự ưu tiên: <b>dịch vụ chuyên dụng cho đúng kiểu dữ liệu</b> hơn dịch vụ đa năng; <b>scale ngang</b> hơn scale dọc; <b>cache và replica</b> trước khi tăng cỡ database; <b>đưa nội dung tới gần người dùng</b> (edge) trước khi thêm Region.</li>
<li>Bẫy chung: chọn dịch vụ đúng chức năng nhưng sai giao thức (EFS cho Windows, ALB cho UDP, CloudFront cho TCP tùy biến) hoặc sai phạm vi (EBS, cluster placement group chỉ trong một AZ).</li></ul>`,
    },
    {
      t: "Storage: chọn loại và tăng hiệu năng (3.1)",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Block storage cho một EC2, database, boot volume</td><td><b>EBS</b>: gp3 mặc định (baseline 3.000 IOPS), io2 Block Express khi cần IOPS rất cao</td></tr>
<tr><td>Đọc ghi tuần tự lớn: log, big data, data warehouse tự dựng</td><td>EBS HDD <b>st1</b>; ít truy cập → <b>sc1</b>. HDD không làm boot volume</td></tr>
<tr><td>Nhanh nhất, dữ liệu tạm (cache, buffer, scratch)</td><td><b>Instance store</b>, mất khi stop/hibernate/terminate</td></tr>
<tr><td>File dùng chung cho nhiều EC2 Linux, nhiều AZ</td><td><b>EFS</b> (NFSv4), performance mode General Purpose, throughput mode Elastic</td></tr>
<tr><td>File share Windows, SMB, Active Directory</td><td><b>FSx for Windows File Server</b></td></tr>
<tr><td>HPC, ML, cần file system song song, nối S3</td><td><b>FSx for Lustre</b></td></tr>
<tr><td>Đa giao thức NFS + SMB + iSCSI, đang dùng NetApp</td><td><b>FSx for NetApp ONTAP</b></td></tr>
<tr><td>Một volume gắn cho nhiều instance cùng AZ</td><td><b>EBS Multi-Attach</b> (io1/io2, tới 16 instance Nitro)</td></tr>
<tr><td>S3 cần nhiều request mỗi giây</td><td>Trải key ra <b>nhiều prefix</b>: mỗi prefix ít nhất 3.500 ghi và 11.000 đọc mỗi giây</td></tr>
<tr><td>Upload object lớn lên S3</td><td><b>Multipart upload</b> (cân nhắc từ 100 MB); tải về song song → byte-range fetch</td></tr>
<tr><td>Upload S3 từ người dùng ở xa bucket</td><td><b>S3 Transfer Acceleration</b> (qua edge location của CloudFront)</td></tr>
<tr><td>Object cần độ trễ mili giây một chữ số</td><td><b>S3 Express One Zone</b> (directory bucket)</td></tr></table>`,
    },
    {
      t: "Storage hybrid và chuyển dữ liệu (3.1, 3.5)",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Ứng dụng tại chỗ ghi file NFS/SMB, dữ liệu nằm ở S3</td><td><b>S3 File Gateway</b></td></tr>
<tr><td>Ứng dụng tại chỗ cần ổ iSCSI, backup lên AWS</td><td><b>Volume Gateway</b></td></tr>
<tr><td>Thay hệ thống băng từ, giữ phần mềm backup</td><td><b>Tape Gateway</b></td></tr>
<tr><td>Migrate hoặc đồng bộ định kỳ file qua mạng, có kiểm tra toàn vẹn</td><td><b>AWS DataSync</b> (cài agent với storage tự quản lý)</td></tr>
<tr><td>Hàng chục, hàng trăm TB mà mạng quá chậm</td><td><b>Snow Family</b> (Snowball Edge; đã đóng với khách hàng mới)</td></tr>
<tr><td>Đối tác gửi file qua SFTP, FTPS, AS2 vào S3 hoặc EFS</td><td><b>AWS Transfer Family</b></td></tr>
<tr><td>Băng thông ổn định, lâu dài giữa data center và AWS</td><td><b>Direct Connect</b></td></tr>
<tr><td>Chuyển database, kể cả khác engine</td><td><b>AWS SCT</b> (schema) + <b>AWS DMS</b> (dữ liệu, nhân bản liên tục)</td></tr></table>`,
    },
    {
      t: "Compute: chọn nền tảng và cấu hình (3.2)",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Code ngắn theo sự kiện, không quản lý server</td><td><b>Lambda</b>: tối đa 30 phút, memory 128–10.240 MB; thêm memory là thêm CPU</td></tr>
<tr><td>Lambda cần phản hồi ngay, tránh cold start</td><td><b>Provisioned concurrency</b></td></tr>
<tr><td>Container, không quản lý server</td><td><b>Fargate</b> (với ECS hoặc EKS)</td></tr>
<tr><td>Đã dùng Kubernetes</td><td><b>EKS</b>; còn lại ưu tiên <b>ECS</b></td></tr>
<tr><td>Job hàng loạt dạng container, có queue, dùng Spot</td><td><b>AWS Batch</b></td></tr>
<tr><td>Spark, Hadoop, Hive</td><td><b>EMR</b> (task node dùng Spot vì không lưu HDFS)</td></tr>
<tr><td>HPC, độ trễ mạng thấp nhất giữa các node</td><td><b>Cluster placement group</b> (một AZ) + <b>EFA</b></td></tr>
<tr><td>Vài instance quan trọng, mỗi cái phần cứng riêng</td><td><b>Spread placement group</b> (tối đa 7 instance đang chạy mỗi AZ)</td></tr>
<tr><td>Hệ phân tán lớn (HDFS, Cassandra, Kafka), tách theo rack</td><td><b>Partition placement group</b> (tối đa 7 partition mỗi AZ)</td></tr>
<tr><td>CPU thấp, thỉnh thoảng tăng vọt</td><td>Họ <b>T</b> (burstable)</td></tr>
<tr><td>Xử lý nhẹ tại edge trên mỗi request</td><td><b>CloudFront Functions</b>; logic nặng hơn → <b>Lambda@Edge</b></td></tr>
<tr><td>Độ trễ cực thấp cho thiết bị trên mạng di động</td><td><b>AWS Wavelength</b>; gần thành phố lớn → <b>Local Zones</b></td></tr></table>`,
    },
    {
      t: "Scaling và tách rời thành phần (3.2)",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Giữ một metric quanh giá trị mục tiêu (CPU 50%)</td><td><b>Target tracking</b> scaling policy</td></tr>
<tr><td>Phản ứng khác nhau theo mức vượt ngưỡng</td><td><b>Step scaling</b></td></tr>
<tr><td>Tải lặp lại theo ngày, tuần; cần scale trước khi tải đến</td><td><b>Predictive scaling</b></td></tr>
<tr><td>Biết trước thời điểm (sự kiện, giờ làm việc)</td><td><b>Scheduled scaling</b></td></tr>
<tr><td>Worker xử lý SQS queue</td><td>Target tracking theo <b>backlog per instance</b>, không chỉ theo số message</td></tr>
<tr><td>Instance khởi động lâu, cần scale-out nhanh</td><td><b>Warm pool</b></td></tr>
<tr><td>Tránh scale liên tiếp khi dùng simple scaling</td><td><b>Cooldown</b> (mặc định 300 giây)</td></tr>
<tr><td>Tải tăng vọt làm quá tải tầng sau</td><td>Đặt <b>SQS queue</b> ở giữa làm bộ đệm</td></tr>
<tr><td>Một event cần tới nhiều hệ thống xử lý độc lập</td><td><b>SNS topic → nhiều SQS queue</b> (fan-out)</td></tr>
<tr><td>Số task của ECS service bám theo tải</td><td><b>Service auto scaling</b> (target tracking)</td></tr>
<tr><td>Scaling plan chung cho nhiều loại tài nguyên</td><td><b>AWS Auto Scaling</b></td></tr></table>`,
    },
    {
      t: "Database: chọn loại và scale (3.3)",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Quan hệ, engine quen thuộc, ít quản trị</td><td><b>RDS</b> (Db2, MariaDB, SQL Server, MySQL, Oracle, PostgreSQL)</td></tr>
<tr><td>Quan hệ, hiệu năng và scale đọc cao</td><td><b>Aurora</b>: tới 15 Aurora Replica, reader endpoint, Aurora Auto Scaling</td></tr>
<tr><td>Tải đọc nặng trên RDS</td><td><b>Read replica</b> (nhân bản bất đồng bộ); Multi-AZ DB instance standby không đọc được</td></tr>
<tr><td>Tải thất thường, dev/test</td><td><b>Aurora Serverless v2</b> (0–384 ACU)</td></tr>
<tr><td>Đọc gần người dùng ở Region khác + DR</td><td><b>Aurora Global Database</b> (tới 10 Region phụ) hoặc cross-Region read replica</td></tr>
<tr><td>Quá nhiều kết nối, Lambda gọi database</td><td><b>RDS Proxy</b></td></tr>
<tr><td>Key-value, quy mô lớn, mili giây một chữ số</td><td><b>DynamoDB</b>; tải khó đoán → on-demand; đa Region ghi được → global tables</td></tr>
<tr><td>DynamoDB cần đọc micro giây</td><td><b>DAX</b></td></tr>
<tr><td>Cache kết quả truy vấn, session</td><td><b>ElastiCache</b>: Valkey/Redis OSS (nhân bản, cấu trúc dữ liệu) hoặc Memcached (đơn giản)</td></tr>
<tr><td>MongoDB / Cassandra / graph</td><td><b>DocumentDB</b> / <b>Keyspaces</b> / <b>Neptune</b></td></tr>
<tr><td>Phân tích SQL trên petabyte</td><td><b>Redshift</b>; Spectrum cho dữ liệu trong S3; concurrency scaling cho cao điểm</td></tr>
<tr><td>Tìm kiếm full-text, phân tích log</td><td><b>OpenSearch Service</b></td></tr></table>`,
    },
    {
      t: "Mạng: phân phối, cân bằng tải, kết nối (3.4)",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>HTTP/HTTPS, định tuyến theo path, host; target là Lambda</td><td><b>Application Load Balancer</b> (tầng 7)</td></tr>
<tr><td>TCP/UDP, hiệu năng cực cao, IP tĩnh mỗi AZ</td><td><b>Network Load Balancer</b> (tầng 4)</td></tr>
<tr><td>Đưa lưu lượng qua firewall, IDS của bên thứ ba</td><td><b>Gateway Load Balancer</b></td></tr>
<tr><td>Nội dung tĩnh và động cho người dùng toàn cầu</td><td><b>CloudFront</b></td></tr>
<tr><td>TCP/UDP toàn cầu, cần 2 IP tĩnh, failover nhanh giữa Region</td><td><b>Global Accelerator</b></td></tr>
<tr><td>Chọn Region nhanh nhất bằng DNS</td><td>Route 53 <b>latency-based routing</b></td></tr>
<tr><td>Private subnet gọi S3, DynamoDB không qua NAT</td><td><b>Gateway VPC endpoint</b> (không tính thêm phí)</td></tr>
<tr><td>Private subnet gọi dịch vụ AWS khác, hoặc lộ một dịch vụ cho VPC khác</td><td><b>Interface endpoint / PrivateLink</b></td></tr>
<tr><td>Nối hai VPC</td><td><b>VPC peering</b> (không bắc cầu, CIDR không được trùng)</td></tr>
<tr><td>Nhiều VPC + on-premises</td><td><b>Transit Gateway</b></td></tr>
<tr><td>On-premises tới AWS: nhanh, rẻ, có mã hóa</td><td><b>Site-to-Site VPN</b> (2 tunnel mỗi connection)</td></tr>
<tr><td>On-premises tới AWS: băng thông ổn định, không qua internet</td><td><b>Direct Connect</b> (dedicated 1, 10, 100, 400 Gbps); mặc định không mã hóa</td></tr>
<tr><td>Nhân viên từ xa vào VPC</td><td><b>Client VPN</b></td></tr>
<tr><td>Tính kích thước subnet</td><td>Mỗi subnet mất <b>5 địa chỉ</b> AWS giữ lại; một subnet nằm trọn trong một AZ</td></tr></table>`,
    },
    {
      t: "Nhập và biến đổi dữ liệu, phân tích (3.5)",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Stream thời gian thực, nhiều consumer, đọc lại được</td><td><b>Kinesis Data Streams</b> (giữ 24 giờ mặc định, tới 365 ngày)</td></tr>
<tr><td>Mỗi consumer cần throughput riêng</td><td><b>Enhanced fan-out</b> (2 MB/giây mỗi shard cho mỗi consumer)</td></tr>
<tr><td>Đưa stream vào S3, Redshift, OpenSearch, không viết code</td><td><b>Amazon Data Firehose</b> (near real-time, chuyển sang Parquet/ORC, Lambda transform)</td></tr>
<tr><td>Phân tích stream bằng SQL, Java (cửa sổ thời gian, bất thường)</td><td><b>Managed Service for Apache Flink</b></td></tr>
<tr><td>Đã dùng Apache Kafka</td><td><b>Amazon MSK</b></td></tr>
<tr><td>Video từ camera</td><td><b>Kinesis Video Streams</b></td></tr>
<tr><td>ETL serverless, tự phát hiện schema</td><td><b>Glue</b> job + crawler + Data Catalog; job bookmark để không xử lý lại</td></tr>
<tr><td>Làm sạch dữ liệu không viết code</td><td><b>Glue DataBrew</b></td></tr>
<tr><td>SQL ad hoc trên S3</td><td><b>Athena</b>; giảm chi phí bằng Parquet/ORC + nén + partition</td></tr>
<tr><td>Phân quyền data lake tới cột, dòng, ô</td><td><b>Lake Formation</b></td></tr>
<tr><td>Dashboard BI</td><td><b>Amazon Quick</b> (Quick Sight, SPICE)</td></tr>
<tr><td>Dữ liệu của bên thứ ba</td><td><b>AWS Data Exchange</b></td></tr>
<tr><td>Spark, Hadoop có sẵn</td><td><b>EMR</b></td></tr></table>`,
    },
  ],
  "4": [
    {
      t: "Công cụ và tính năng quản lý chi phí",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Xem xu hướng, lọc/nhóm chi phí, <b>dự báo</b> (nhìn lại 13 tháng, dự báo 18 tháng)</td><td><b>AWS Cost Explorer</b></td></tr>
<tr><td><b>Cảnh báo</b> khi chi phí/mức dùng thực tế hoặc dự báo vượt ngưỡng (email, SNS)</td><td><b>AWS Budgets</b> (cost, usage, RI/Savings Plans utilization và coverage)</td></tr>
<tr><td>Tự động <b>chặn/hạn chế</b> khi vượt ngưỡng</td><td>Budgets + <b>budget actions</b> (IAM policy, SCP, nhắm EC2/RDS)</td></tr>
<tr><td>Dữ liệu <b>chi tiết nhất</b>: theo giờ, từng resource, truy vấn SQL</td><td><b>AWS Cost and Usage Report</b> → S3 → Athena / Redshift / Amazon Quick</td></tr>
<tr><td>Phân bổ chi phí theo dự án, phòng ban</td><td><b>Cost allocation tags</b> (phải activate ở management account)</td></tr>
<tr><td>Một hóa đơn, gộp mức dùng để hưởng volume discount, chia sẻ RI/Savings Plans</td><td><b>Consolidated billing</b> (AWS Organizations)</td></tr>
<tr><td>Khuyến nghị right sizing cho EC2, EBS, Lambda…</td><td>AWS Compute Optimizer</td></tr>
<tr><td>Phát hiện chi tiêu bất thường, không đặt ngưỡng</td><td>AWS Cost Anomaly Detection</td></tr></table>
<ul><li>Cost Explorer và Budgets chỉ <b>cho thấy và cảnh báo</b>; tiền giảm nhờ đổi kiến trúc, kích cỡ, mô hình giá.</li>
<li>Tag đã gắn nhưng không lọc được trong Cost Explorer → chưa <b>activate</b> cost allocation tag.</li></ul>`,
    },
    {
      t: "S3: chọn storage class và kiểu retrieval",
      h: `
<table><tr><th>Yêu cầu</th><th>Storage class</th><th>Nhớ</th></tr>
<tr><td>Truy cập thường xuyên; file ngắn ngày; hàng triệu file nhỏ</td><td><b>S3 Standard</b></td><td>Không tối thiểu, không phí retrieval</td></tr>
<tr><td>Access pattern không đoán được</td><td><b>S3 Intelligent-Tiering</b></td><td>Không phí retrieval; phí giám sát theo object; bỏ qua object dưới 128 KB; 30 ngày không truy cập → IA tier</td></tr>
<tr><td>Ít truy cập, cần ngay, chịu được mất AZ</td><td><b>S3 Standard-IA</b></td><td>Tối thiểu 30 ngày, 128 KB; phí retrieval theo GB</td></tr>
<tr><td>Ít truy cập, cần ngay, tái tạo được</td><td><b>S3 One Zone-IA</b></td><td>Một AZ, rẻ hơn Standard-IA</td></tr>
<tr><td>Archive, đọc khoảng mỗi quý, cần mili giây</td><td><b>Glacier Instant Retrieval</b></td><td>Tối thiểu 90 ngày</td></tr>
<tr><td>Archive, chờ được phút đến giờ</td><td><b>Glacier Flexible Retrieval</b></td><td>Tối thiểu 90 ngày; Expedited 1–5 phút, Standard 3–5 giờ, Bulk 5–12 giờ (miễn phí)</td></tr>
<tr><td>Giữ nhiều năm, rẻ nhất, chờ được 12–48 giờ</td><td><b>Glacier Deep Archive</b></td><td>Tối thiểu 180 ngày; Standard trong 12 giờ, Bulk trong 48 giờ; không có Expedited</td></tr></table>
<ul><li><b>S3 Lifecycle</b>: transition (xuống lớp lạnh hơn theo tuổi) + expiration (tự xóa); thêm rule cho noncurrent versions và AbortIncompleteMultipartUpload.</li>
<li><b>Requester Pays</b>: người tải trả phí request + tải về; chủ bucket trả phí lưu trữ.</li>
<li>Nhiều file nhỏ → <b>gộp lại</b> trước khi upload; object từ 100 MB → <b>multipart upload</b>; Transfer Acceleration nhanh hơn nhưng tốn thêm.</li></ul>`,
    },
    {
      t: "Block, file, backup, hybrid: yêu cầu → lựa chọn",
      h: `
<table><tr><th>Yêu cầu</th><th>Chọn</th></tr>
<tr><td>Volume đa dụng, boot volume, cần IOPS độc lập với dung lượng</td><td><b>EBS gp3</b> (sẵn 3,000 IOPS, 125 MiB/s)</td></tr>
<tr><td>IOPS rất cao, ổn định cho database quan trọng</td><td>EBS io2</td></tr>
<tr><td>Đọc ghi tuần tự, truy cập thường xuyên (big data, log)</td><td><b>EBS st1</b> (HDD, không boot được)</td></tr>
<tr><td>Block storage ít truy cập, giá thấp nhất</td><td><b>EBS sc1</b> (HDD, không boot được)</td></tr>
<tr><td>Snapshot giữ từ 90 ngày, hiếm khi restore</td><td>EBS Snapshots Archive (rẻ hơn tới 75%)</td></tr>
<tr><td>File dùng chung Linux/NFS, tự co giãn; file lạnh</td><td><b>Amazon EFS</b> + lifecycle sang IA / Archive</td></tr>
<tr><td>File share Windows/SMB/Active Directory</td><td>FSx for Windows File Server (HDD, Data Deduplication để tiết kiệm)</td></tr>
<tr><td>HPC/ML, xử lý ngắn hạn, nối S3</td><td>FSx for Lustre (scratch)</td></tr>
<tr><td>Database storage tăng khó đoán</td><td>RDS storage autoscaling + maximum storage threshold (chỉ tăng, không giảm)</td></tr>
<tr><td>Backup tập trung nhiều dịch vụ, nhiều account; bản cũ sang cold storage</td><td><b>AWS Backup</b></td></tr>
<tr><td>Ứng dụng tại chỗ dùng S3 như file share / thay băng từ</td><td>Storage Gateway: S3 File Gateway / Tape Gateway (file, volume, tape)</td></tr>
<tr><td>Chuyển NFS/SMB/HDFS/object lên S3, EFS, FSx qua mạng</td><td><b>AWS DataSync</b></td></tr>
<tr><td>Đối tác gửi file qua SFTP/FTPS/FTP/AS2</td><td><b>AWS Transfer Family</b> → S3 hoặc EFS</td></tr>
<tr><td>Hàng chục–trăm TB, băng thông hẹp, hạn ngắn</td><td>Thiết bị Snow (Snowball Edge) chuyển offline</td></tr></table>
<ul><li>EBS trả theo dung lượng <b>cấp phát</b> và chỉ tăng được, không giảm được → cấp vừa đủ, tăng dần bằng Elastic Volumes.</li></ul>`,
    },
    {
      t: "Compute: mua kiểu nào? (purchasing options)",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Tải ngắn hạn, thất thường, không được gián đoạn</td><td><b>On-Demand</b></td></tr>
<tr><td>Tải ổn định 1–3 năm, có thể đổi họ máy, Region, sang Fargate/Lambda</td><td><b>Compute Savings Plans</b> (tới 66%)</td></tr>
<tr><td>Tải ổn định, cố định một họ máy trong một Region, giảm sâu nhất</td><td><b>EC2 Instance Savings Plans</b> (tới 72%) hoặc Standard RI</td></tr>
<tr><td>Muốn RI nhưng có thể đổi họ máy</td><td><b>Convertible RI</b> (exchange được, không bán lại được)</td></tr>
<tr><td>Muốn bán lại cam kết thừa</td><td><b>Standard RI</b> trên Reserved Instance Marketplace</td></tr>
<tr><td>Batch, stateless, chịu gián đoạn, rẻ nhất</td><td><b>Spot Instances</b> (tới 90%, cảnh báo 2 phút)</td></tr>
<tr><td>Nền ổn định + phần co giãn rẻ trong một group</td><td>Auto Scaling group <b>mixed instances</b>: On-Demand base + Spot nhiều instance type</td></tr>
<tr><td>License theo socket/core (BYOL), cần thấy core</td><td><b>Dedicated Hosts</b> + AWS License Manager</td></tr>
<tr><td>Phần cứng riêng cho một account, không cần quản lý host</td><td><b>Dedicated Instances</b></td></tr>
<tr><td>Chắc chắn có công suất trong một AZ, không cam kết kỳ hạn</td><td><b>On-Demand Capacity Reservation</b> (không giảm giá; ghép với Savings Plans/regional RI)</td></tr>
<tr><td>Giảm giá kèm giữ công suất trong một AZ</td><td><b>Zonal RI</b> (regional RI không giữ công suất)</td></tr>
<tr><td>Dev/test chỉ dùng giờ hành chính</td><td>Tắt ngoài giờ (scheduled scaling, stop, hibernate); không cam kết 24/7</td></tr></table>`,
    },
    {
      t: "Compute: dùng sao cho hiệu quả (right-sizing, scaling, serverless, edge)",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>Tìm instance thừa/thiếu công suất, đề xuất instance type</td><td><b>AWS Compute Optimizer</b> (opt in; metric 14 ngày, tới 93 ngày nếu trả phí)</td></tr>
<tr><td>Giữ một metric quanh mục tiêu (CPU 50%)</td><td><b>Target tracking</b> scaling</td></tr>
<tr><td>Tải tăng theo lịch biết trước</td><td><b>Scheduled scaling</b></td></tr>
<tr><td>Tải có chu kỳ ngày/tuần, ứng dụng khởi động lâu</td><td><b>Predictive scaling</b></td></tr>
<tr><td>Khởi động lâu, cần giữ trạng thái RAM, tắt được khi rảnh</td><td><b>EC2 hibernation</b> (bật lúc launch, root EBS mã hóa, RAM Linux &lt; 150 GiB)</td></tr>
<tr><td>HTTP/HTTPS, định tuyến theo path/host, gộp nhiều dịch vụ</td><td><b>ALB</b> (Layer 7)</td></tr>
<tr><td>TCP/UDP, IP tĩnh, hàng triệu request mỗi giây</td><td><b>NLB</b> (Layer 4)</td></tr>
<tr><td>Đưa traffic qua firewall appliance bên thứ ba</td><td><b>Gateway Load Balancer</b> (Layer 3, GENEVE)</td></tr>
<tr><td>Việc ngắn, theo sự kiện, thưa</td><td><b>Lambda</b> (tối đa 30 phút, tới 10.240 MB)</td></tr>
<tr><td>Container, không quản lý server</td><td><b>Fargate</b>; chịu gián đoạn → <b>Fargate Spot</b> (cảnh báo 2 phút)</td></tr>
<tr><td>Tải cao ổn định, cần toàn quyền, GPU, license</td><td><b>EC2</b> + Savings Plans/Spot</td></tr>
<tr><td>Sửa header, redirect ở edge, quy mô rất lớn</td><td><b>CloudFront Functions</b></td></tr>
<tr><td>Logic ở edge cần gọi mạng hoặc đọc body</td><td><b>Lambda@Edge</b></td></tr>
<tr><td>Cùng API AWS tại data center của mình</td><td><b>AWS Outposts</b></td></tr>
<tr><td>Chạy container trên server sẵn có, quản lý bằng ECS / Kubernetes</td><td><b>ECS Anywhere</b> / <b>EKS Anywhere</b></td></tr></table>`,
    },
    {
      t: "Database tiết kiệm: yêu cầu → dịch vụ / tính năng",
      h: `
<table><tr><th>Yêu cầu trong đề</th><th>Chọn</th></tr>
<tr><td>DynamoDB, lưu lượng khó đoán / tăng vọt / ứng dụng mới</td><td><b>On-demand capacity mode</b> (trả theo request, không có lưu lượng thì không tốn tiền throughput)</td></tr>
<tr><td>DynamoDB, lưu lượng đều và đoán được</td><td><b>Provisioned + auto scaling</b>, thêm reserved capacity (chỉ bảng Standard)</td></tr>
<tr><td>Tính capacity DynamoDB</td><td><b>1 RCU</b> = 1 strongly consistent read/giây (hoặc 2 eventually consistent) cho item ≤ 4 KB · <b>1 WCU</b> = 1 write/giây cho item ≤ 1 KB</td></tr>
<tr><td>Bảng DynamoDB ít đọc, storage là chi phí chính</td><td>Table class <b>Standard-IA</b></td></tr>
<tr><td>Tự xóa item hết hạn (session, log, số đo cũ)</td><td><b>DynamoDB TTL</b> (không tốn write throughput)</td></tr>
<tr><td>Relational, dùng ít hoặc thất thường, dev/test</td><td><b>Aurora Serverless</b> (1 ACU ≈ 2 GiB bộ nhớ; tối thiểu 0 ACU thì tự tạm dừng)</td></tr>
<tr><td>Dev/test RDS chỉ dùng giờ hành chính</td><td><b>Stop/start theo lịch</b> (tối đa 7 ngày rồi tự start; vẫn trả storage và backup), Single-AZ</td></tr>
<tr><td>Production 24/7 ổn định 1–3 năm</td><td><b>Reserved DB instance</b>; sắp đổi engine / Region / dịch vụ → <b>Database Savings Plans</b></td></tr>
<tr><td>Truy vấn đọc lặp lại làm nặng database</td><td><b>ElastiCache</b> (lazy loading + TTL, write-through); DynamoDB cần micro giây → <b>DAX</b></td></tr>
<tr><td>Báo cáo làm chậm primary</td><td><b>Read replica</b> (standby của Multi-AZ không phục vụ đọc)</td></tr>
<tr><td>"Too many connections", Lambda + RDS</td><td><b>RDS Proxy</b> (connection pooling)</td></tr>
<tr><td>Giữ backup lâu hơn 35 ngày, nhiều dịch vụ, nhiều tài khoản</td><td><b>AWS Backup</b> (hoặc manual snapshot, export sang S3); automated backup RDS chỉ 0–35 ngày</td></tr>
<tr><td>Phân tích / OLAP trên dữ liệu lớn</td><td><b>Redshift</b> (columnar); dùng thất thường → <b>Redshift Serverless</b> hoặc pause cluster</td></tr>
<tr><td>Đổi engine để bỏ licence (Oracle → Aurora PostgreSQL)</td><td><b>AWS SCT / DMS Schema Conversion</b> + <b>AWS DMS</b>; ít downtime → <b>full load + CDC</b></td></tr>
<tr><td>Chuyển nguyên máy chủ lên EC2 (rehost)</td><td><b>AWS Application Migration Service</b> (không phải DMS)</td></tr></table>`,
    },
    {
      t: "Mạng trong VPC: NAT, VPC endpoint và data transfer",
      h: `
<table><tr><th>Yêu cầu / tình huống</th><th>Chọn</th></tr>
<tr><td>Private subnet gửi nhiều dữ liệu tới S3 hoặc DynamoDB, giảm phí NAT</td><td><b>Gateway endpoint</b> (chỉ S3, DynamoDB; không tốn thêm tiền)</td></tr>
<tr><td>Gọi dịch vụ AWS khác (SQS, ECR, Secrets Manager…) không qua internet</td><td><b>Interface endpoint</b> (PrivateLink): tính theo giờ mỗi AZ + GB xử lý</td></tr>
<tr><td>Vào S3 bằng private IP từ on-premises</td><td>Interface endpoint (gateway endpoint không dùng được từ on-premises, VPC peered ở Region khác, transit gateway)</td></tr>
<tr><td>Production, nhiều AZ, cần highly available</td><td><b>NAT gateway ở mỗi AZ</b>, route table trỏ NAT cùng AZ</td></tr>
<tr><td>Dev/test, ít lưu lượng, chấp nhận gián đoạn</td><td><b>Một NAT gateway dùng chung</b></td></tr>
<tr><td>NAT gateway so với NAT instance</td><td>NAT gateway: managed, tính giờ + GB xử lý. NAT instance: tính theo instance type, tự vá và failover</td></tr></table>
<table><tr><th>Đường đi của dữ liệu</th><th>Tính tiền</th></tr>
<tr><td>Internet → AWS</td><td>Miễn phí</td></tr>
<tr><td>Cùng AZ, private IP (kể cả qua VPC peering)</td><td>Miễn phí</td></tr>
<tr><td>AZ → AZ cùng Region</td><td>Có phí, tính cả hai đầu</td></tr>
<tr><td>Region → Region</td><td>Có phí, tính ở Region gửi</td></tr>
<tr><td>AWS → internet</td><td>Có phí, thường cao nhất</td></tr>
<tr><td>Qua public IP / Elastic IP</td><td>Tính như data transfer trong Region hoặc internet, dù cùng AZ</td></tr></table>`,
    },
    {
      t: "Kết nối hybrid, CDN, DNS và throttling theo chi phí",
      h: `
<table><tr><th>Yêu cầu / tình huống</th><th>Chọn</th></tr>
<tr><td>Kết nối private nhanh, rẻ, mã hóa, lưu lượng vừa</td><td><b>Site-to-Site VPN</b> (tính theo giờ mỗi connection; tunnel chuẩn tối đa 1,25 Gbps)</td></tr>
<tr><td>Hiệu năng ổn định, lưu lượng lớn và đều</td><td><b>Direct Connect</b> (port hours + data transfer out)</td></tr>
<tr><td>Direct Connect dưới 1 Gbps</td><td><b>Hosted connection</b> qua Partner (50 Mbps – 25 Gbps); dedicated: 1, 10, 100, 400 Gbps</td></tr>
<tr><td>Tăng băng thông VPN vượt một tunnel</td><td>Transit Gateway + <b>ECMP</b> (BGP)</td></tr>
<tr><td>Backup rẻ cho Direct Connect</td><td>Site-to-Site VPN</td></tr>
<tr><td>Vài VPC, chi phí thấp nhất</td><td><b>VPC peering</b> (không phí tạo, không phí xử lý GB)</td></tr>
<tr><td>Nhiều VPC + on-premises, định tuyến tập trung</td><td><b>Transit Gateway</b> (giờ mỗi attachment + GB xử lý)</td></tr>
<tr><td>Giảm data transfer out và tải origin</td><td><b>CloudFront</b> (AWS origin → CloudFront miễn phí); price class thấp hơn nếu người xem tập trung; gói flat-rate nếu cần hóa đơn cố định</td></tr>
<tr><td>UDP/TCP, IP tĩnh, failover đa Region nhanh</td><td><b>Global Accelerator</b> (cộng thêm tiền giờ + Data Transfer-Premium)</td></tr>
<tr><td>Nhiều ứng dụng, giảm số load balancer</td><td>Một <b>ALB</b> với host-based và path-based routing</td></tr>
<tr><td>Tên miền gốc trỏ tới tài nguyên AWS, không trả tiền query</td><td>Route 53 <b>alias record</b></td></tr>
<tr><td>Giới hạn request theo từng khách hàng</td><td>API Gateway <b>usage plan + API key</b> (vượt ngưỡng: 429)</td></tr>
<tr><td>Hấp thụ đợt tăng vọt, xử lý bất đồng bộ</td><td><b>SQS</b> làm bộ đệm</td></tr>
<tr><td>Chặn IP gửi quá nhiều request</td><td>AWS WAF <b>rate-based rule</b></td></tr></table>`,
    },
  ],
};
