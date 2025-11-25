# AIM Consulting - Code Challenge Questions

---

### 1. Please describe the differences between IaaS, PaaS, and SaaS and give examples of each in a cloud platform of your choosing.

The cloud computing stack is really about where you want to draw the line between responsibility and convenience. Infrastructure as a Service (IaaS) gives you the raw materials (compute, storage, networking) and you build everything else on top. You're managing the operating system, installing software, configuring security groups, handling patches and updates. It's the most control you can have in the cloud, but also the most responsibility.

Platform as a Service (PaaS) is a step up the abstraction ladder. Instead of worrying about the infrastructure directly, you just deploy your code and let the platform handle scaling, deployment, load balancing, and all other operational overhead. You're focusing on your application logic, not being a SysAdmin.
ts. The vendor handles everything: infrastructure, platform, updates, security patches. You're just using the software.

Software as a Service (SaaS) is the fully managed end of the spectrum. You're not deploying anything—you're just using an application that already exisity. You just configure it for your needs.

I will use AWS products as an example; EC2 is the classic IaaS option. You get a virtual machine, you SSH in, install Node.js, configure your web server, manage SSL certificates for HTTPS. It's powerful but you're responsible for a lot. Elastic Beanstalk is PaaS; you zip up your Node.js code, upload it, and the platform figures out deployment, scaling, and load balancing. You're no longer thinking about servers. Lastly, there's something like AWS AppSync, which is much closer to SaaS; as the developer, you define your GraphQL schema and the platform does the heavy lifting.

My rule of thumb is that you reach for SaaS when it solves your exact problem. You use PaaS when you need some customization but don't want operational overhead. And you only go to IaaS when you really need that extent of control, which is often less frequent than people think.

---

### 2. What are the considerations of a build or buy decision when planning and choosing software?

I've seen this decision from both extremes. In government procurement, buying was mandated by compliance rules and procurement frameworks. In lean startups, the default was to build because we couldn't afford enterprise solutions (most of the time, I was the builder, and thankfully I had a library of reusable tools that I could recycle from project to project). Both experiences taught me that there's rarely a clear winner without understanding your specific context.

The build-versus-buy decision really comes down to strategic alignment. Is this capability core to your value proposition, or is it something commoditized that others have already solved? If you're a fintech company deciding between building or buying payment processing, that's genuinely a build or buy question. But if you're deciding whether to build or buy your internal chat system, that's different. The money and differentiation lives in the payment logic, not the communication infrastructure.

Total cost of ownership matters. When you buy, you're accounting for licensing, integration work, training, and vendor lock-in. When you build, you're trading those costs for development time, ongoing maintenance, technical debt, and the opportunity cost of your best engineers not working on core product. I've been in government contracting where we purchased expensive COTS solutions, then spent years customizing them because they didn't fit the business. The hidden cost of buying was sometimes higher than building from scratch would have been.

Time to value is another consideration. If you need something deployed immediately, buying is usually faster. Building takes runway, which matters in competitive markets or under deadline pressure. But control and flexibility matter too. Will you need to evolve this system constantly as your business needs change? Will your vendor's roadmap actually align with where you're going? THIS IS CRUCIAL! If you are working with a broker-dealer, you need to ensure that your vendor can keep up with regulatory changes (SEC, FINRA etc.) or you may find yourself out of compliance. As a boss once told me, "If you own the McDonalds, and your worker mishandles the coffee and it burns a customer, the customer doesn't sue the worker, they sue McDonalds." The same applies to vendors.

From startup experience, I learned that building everything yourself spreads your engineering thin and creates technical debt. We built solutions that were already solved well by others, and it cost us. From government work, I learned that buying doesn't automatically mean you're done—sometimes the customization work becomes a bigger burden than building it yourself would have been.

The practical answer is it's rarely purely build or buy. Usually it's build on top of what you buy. Use managed services for the commodities, reserve your engineers for what actually differentiates your business.

---

### 3. What are the foundational elements and considerations when developing a serverless architecture?

Serverless is a fundamentally different paradigm from server-based systems. You're not managing servers, which is great, but it means rethinking your architecture from the ground up. Everything revolves around events, as our functions don't run continuously. That's an HTTP request coming through API Gateway, a file being uploaded to S3, a message arriving in a queue, a scheduled trigger, or a database change. Your entire architecture gets organized around these event sources and the handlers that respond to them.
Functions have to be stateless. They spin up, do their work, and shut down. There's no persistent local state hanging around between invocations. This sounds restrictive at first, but it's actually what makes serverless scale. If you need to store state, you push it out to a database, a cache like Redis, or S3. You stop thinking about the function holding things in memory.

You write discrete, single-purpose functions instead of one monolithic application. Each one should do one thing well and be independently deployable. This takes discipline because it's easy to write a function that does everything. But keeping them focused makes them easier to understand and faster to execute.

Lean on managed services heavily. Don't build your own message queue or database layer. Use API Gateway for routing, DynamoDB or RDS for data, SQS and SNS for messaging, Step Functions for orchestration. Let AWS handle the operational burden while you focus on logic.

Cold starts are real and they matter. If a function hasn't been called in a while, it needs to spin up, which adds latency. You can mitigate this with scheduled warm-up calls, provisioned concurrency, or choosing faster runtimes like Node.js. There are also hard limits you need to design around: Lambda times out after 15 minutes, has memory constraints and concurrent execution limits. You can't just assume your function will be available forever.

Observability becomes harder in serverless. You can't SSH into a server and check logs directly. You need structured logging with correlation IDs so you can trace a request across multiple functions, distributed tracing tools like X-Ray, centralized log aggregation, and custom metrics. This isn't optional—you need this to understand what's actually happening.

Security still applies, maybe even more carefully. Use least privilege for IAM roles, keep secrets in Secrets Manager, think about VPC access to databases, validate input at every boundary. Not managing infrastructure doesn't mean you can skip security.

Cost is worth understanding. You pay per invocation and per millisecond of execution time. For sporadic, bursty workloads that's fantastic—you only pay for what you use. But at scale with millions of invocations it gets expensive fast. Actually model your traffic and compare the costs against traditional compute before you commit. Sometimes serverless ends up more expensive.

And finally, vendor lock-in is real. Serverless ties you to your provider's ecosystem in ways traditional infrastructure doesn't. If portability matters to you, you need to think about abstraction layers or multi-cloud strategies from the beginning.

---

### 4. Please describe the concept of composition over inheritance

Composition over inheritance is one of those design principles that sounds academic until you've been burned by deep inheritance hierarchies. The idea is straightforward: build complex behavior by combining smaller objects rather than inheriting from parent classes.

The problem with inheritance is the rigid coupling it creates. When class B inherits from class A, B is forever tied to A's implementation. Change A, and you can break B in ways that aren't obvious. Go deeper in the hierarchy and you hit what's called the fragile base class problem—a small change at the top cascades unpredictably through all the children.

Real-world objects also don't fit neatly into "is-a" relationships. I've seen developers struggle trying to model a Penguin that inherits from Bird. Penguins don't fly, so do you make Bird not fly by default? Override fly() to throw an error? These issues, albeit silly on the surface, can become messy. The hierarchy becomes rigid, and parent classes accumulate functionality just to serve all their children.

Composition uses "has-a" relationships instead. A Bird doesn't inherit fly from Animal; rather, it has a flyBehavior it can call. A Penguin just doesn't have a fly behavior. Simpler.

The practical benefits are significant. You swap behaviors at runtime. Mock dependencies easily for testing. Each component has one responsibility. Changes to one piece don't cascade through the system. In modern development you see this everywhere—dependency injection patterns, strategy patterns, React's component composition, small functions that combine into larger ones. The ecosystem has basically settled on composition as the default pattern.

It takes more deliberate thinking than inheritance, but you end up with code that's easier to test, easier to change, and easier to understand.

---

### 5. Describe a design pattern you've used in production code. What was the pattern? How did you use it? Given the same problem, how would you modify your approach based on your experience?

I worked on a fintech system that pulled data from three different places. There was a PostgreSQL database for current transactions, a legacy SQL Server database with historical data that nobody wanted to migrate, and an external API for real-time pricing. Different parts of the application needed different sources, and sometimes we needed to combine data from multiple sources. Without a clear structure, this became incredibly messy.

I created a Repository layer that acted as a middleman between the business logic and the actual data sources. A good analogy is a librarian. Instead of everyone going directly to the stacks and figuring out how books are organized, they ask the librarian. The librarian knows whether a book is in the SQL Server cabinet, the PostgreSQL shelf, or the API database. The key thing is that the business logic never had to know or care where the data was actually coming from.

I combined this with the Strategy pattern so I could swap out different data source implementations. Each data source implemented the same interface: getById, search, save. This meant the application didn't care if it was talking to PostgreSQL or the external API. I also built a composite repository that could intelligently try the primary database first, fall back to the legacy system if needed, or hit the external API for pricing data. All the coordination logic lived there. The business code stayed clean.

Testing was straightforward because everything was behind an interface. I could just create fake repositories for testing without touching real databases.

Looking back, I made some mistakes. I created too many abstraction layers. For simple queries, the repository pattern actually added more complexity than it solved. Simple things should be simple. I should have kept things basic until I actually proved I needed the abstraction. That's called YAGNI: You Aren't Gonna Need It (also something I gathered from a senior dev).

I also built caching into the repositories themselves, which mixed two separate concerns together. Now I would keep caching separate. Wrap a repository with a caching layer that sits on top of it, completely independent. That way if I don't need caching, I just don't use it. For complex queries, I forced everything into a SearchCriteria object, which became unwieldy. A Query Object pattern where you build up queries compositionally would have been cleaner.

The real takeaway is that patterns are tools to solve problems, not things to use just because you know them. I reached for repository and strategy because they were concepts I understood, not necessarily because they were the best answer for what we were trying to build. The patterns that work are the ones that solve the actual problem in front of you, not hypothetical problems you might have someday.

