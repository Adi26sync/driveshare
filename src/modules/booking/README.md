# booking module

Domain service layer for the booking bounded context. Route handlers stay thin —
they parse, authorize, delegate here, and serialize. Business logic lives here,
never in a React component or a route file. (Build-prompt §1.10)
