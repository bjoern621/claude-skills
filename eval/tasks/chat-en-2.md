kind: chat-en

My web app `web` sends emails (sign-up confirmations, password resets, a weekly digest) from inside the request handler, and some requests take 3 seconds because of it. I want to move the sending into a background job queue. The app already uses PostgreSQL and runs on two VMs. Should I use Redis with a queue library, RabbitMQ, or a jobs table in PostgreSQL?
